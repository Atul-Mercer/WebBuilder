import { Request, Response } from 'express';
import prisma from '../lib/prisma.js';
import openai from '../configs/openai.js';
import { version } from 'node:os';

/* ------------------------- MAKE A REVISION ------------------------- */

export const makeRevision  = async (req: Request, res: Response) => {
  const userId = req.userId;

  try {
    const { projectId } = req.params;
    const { message } = req.body;

    const user = await prisma.user.findUnique({
      where: { id: userId }
    });
    
    if(!userId || !user) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!user || user.credits < 5) {
      return res.status(403).json({ error: 'Add more credits to make changes' });
    }

    if (!message || message.trim() === '') {
      return res.status(400).json({ error: 'Please enter valid prompt' });
    }

    const currentProject = await prisma.websiteProject.findFirst({
      where: { id: projectId, userId },
      include: { versions: true }
    });

    if (!currentProject) {
      return res.status(404).json({ error: 'Project not found' });
    }

    // Save user message
    await prisma.conversation.create({
      data: {
        role: 'user',
        content: message,
        projectId
      }
    });

    // Deduct credits
    await prisma.user.update({
      where: { id: userId },
      data: { credits: { decrement: 5 } }
    });

    /* -------------------- ENHANCE PROMPT -------------------- */

    const promptEnhanceResponse = await openai.chat.completions.create({
      model: 'z-ai/glm-4.5-air:free',
      messages: [
        {
          role: 'system',
          content: `
You are a prompt enhancement specialist.
Enhance the user's website change request to be more specific and actionable.

Return ONLY the enhanced request (1–2 sentences).
          `
        },
        {
          role: 'user',
          content: `user request: ${message}`
        }
      ]
    });

    // Get enhanced prompt
    const enhancedPrompt =
      promptEnhanceResponse.choices[0]?.message?.content || message;

    await prisma.conversation.create({
      data: {
        role: 'assistant',
        content: `I have enhanced your prompt: "${enhancedPrompt}"`,
        projectId
      }
    });

     

    /* -------------------- GENERATE UPDATED CODE -------------------- */

    const codeGenerationResponse = await openai.chat.completions.create({
      model: 'z-ai/glm-4.5-air:free',
      messages: [
        {
          role: 'system',
          content: `
You are an expert web developer.

Return ONLY the updated HTML code.
- Use Tailwind CSS only
- Complete HTML document
- No markdown, no explanation
          `
        },
        {
          role: 'user',
          content: `
Current website code:
${currentProject.current_code}

Requested change:
${enhancedPrompt}
          `
        }
      ]
    });

    const code = codeGenerationResponse.choices[0]?.message?.content || '';
    if(!code){
        await prisma.conversation.create({
            data: {
              role: 'assistant',
              content:
                'Unable to generate code please try again',
              projectId
            }
          })
          await prisma.user.update({
            where: { id: userId },
            data: { credits: { increment: 5 } }
          })
          return
    }
    
    const Version = await prisma.version.create({
      data: {
        code: code.replace(/```[a-z]*\n?/gi, '')
          .replace(/```$/g, '')
            .trim(),
        description: 'initial version',
        projectId
      }
    });

   

    await prisma.conversation.create({
      data: {
        role: 'assistant',
        content:
          'I have made the changes to your website! You can now preview it.',
        projectId
      }
    })
   


    await prisma.websiteProject.update({
        where: { id: projectId },
        data: {
          current_code: code.replace(/```[a-z]*\n?/gi, '')
            .replace(/```$/g, '')
                .trim(),
          current_version_index: Version.id
        }
      });

    return res.json({ message: 'Change made successfully' });
     
  } catch (error: any) {

      await prisma.user.update({
        where: { id: userId },
        data: { credits: { increment: 5 } }
      });
    

    console.error(error.code || error.message);
    return res.status(500).json({ message : error.message});
  }
};

/* ------------------------- ROLLBACK VERSION ------------------------- */

export const rollBackToRevision = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { projectId, versionId } = req.params;
    const normalizedProjectId = Array.isArray(projectId)
      ? projectId[0]
      : projectId;

    const project = await prisma.websiteProject.findFirst({
      where: { id: normalizedProjectId, userId },
      include: { versions: true }
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const selectedVersion = project.versions.find(
      (v) => v.id === versionId
    );

    if (!selectedVersion) {
      return res.status(404).json({ error: 'Version not found' });
    }

    await prisma.websiteProject.update({
      where: { id: normalizedProjectId },
      data: {
        current_code: selectedVersion.code,
        current_version_index: selectedVersion.id
      }
    });

    await prisma.conversation.create({
      data: {
        role: 'assistant',
        content:
          'I have rolled back your website to the selected version.',
        projectId: project.id
      }
    });

    return res.json({ message: 'Version rolled back successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/* ------------------------- DELETE PROJECT ------------------------- */

export const deleteProject = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { projectId } = req.params;
    const normalizedProjectId = Array.isArray(projectId)
      ? projectId[0]
      : projectId;

    await prisma.websiteProject.delete({
      where: { id: normalizedProjectId, userId }
    });

    return res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/* ------------------------- PROJECT PREVIEW ------------------------- */

export const getProjectCodePreview = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { projectId } = req.params;
    const normalizedProjectId = Array.isArray(projectId)
      ? projectId[0]
      : projectId;

    const project = await prisma.websiteProject.findFirst({
      where: { id: normalizedProjectId, userId }
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    return res.json({ project });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/* ------------------------- GET PUBLISHED PROJECTS ------------------------- */

export const getPublishedProjects = async (_: Request, res: Response) => {
  try {
    const projects = await prisma.websiteProject.findMany({
      where: { isPublished: true },
      include: { user: true }
    });

    res.json({ project: projects });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/* ------------------------- GET PROJECT BY ID ------------------------- */

export const getProjectById = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const normalizedProjectId = Array.isArray(projectId)
      ? projectId[0]
      : projectId;

    const project = await prisma.websiteProject.findFirst({
      where: { id: normalizedProjectId, isPublished: true }
    });

    if (!project || !project.current_code) {
      return res.status(404).json({ error: 'Project not found' });
    }

    return res.json({ code: project.current_code });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};


export const saveProject = async (req: Request, res: Response) => {
    try {
      const userId = req.userId;
      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
  
      const { projectId } = req.params;
      const normalizedProjectId = Array.isArray(projectId)
        ? projectId[0]
        : projectId;
  
      const { code } = req.body;
  
      if (!code || code.trim() === '') {
        return res.status(400).json({ error: 'Code is required' });
      }
  
      const project = await prisma.websiteProject.findFirst({
        where: { id: normalizedProjectId, userId }
      });
  
      if (!project) {
        return res.status(404).json({ error: 'Project not found' });
      }
  
      await prisma.websiteProject.update({
        where: { id: normalizedProjectId },
        data: {
          current_code: code,
          // manual save → no new AI version created
          current_version_index: project.current_version_index
        }
      });
  
      return res.json({ message: 'Project saved successfully' });
    } catch (error: any) {
      console.error(error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  };
  