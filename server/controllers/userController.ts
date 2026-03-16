import { Request, Response } from "express" // Fix typo: 'response' to 'Response'
import prisma from "../lib/prisma.js";
import openai from "../configs/openai.js";
import Stripe from "stripe"

//get user credits

export const getUserCredits = async (req: Request, res: Response) => {
    try {
        const userId = req.userId; // Use userId from extended Request type
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const user = await prisma.user.findUnique({
            where: { id: userId },
    
        });
        // TODO: Fetch user credits from database here
         res.json({ credits: user?.credits });
    } catch (error : any) {
        return res.status(500).json({ error: 'Internal server error' });
    }
}



//controller function to create new project 
// export const createUserProject = async (req: Request, res: Response) => {
//     const userId = req.userId; // Use userId from extended Request type
//     try {
//         const { initial_prompt } = req.body;

//         if (!userId) {
//             return res.status(401).json({ error: 'Unauthorized' });
//         }
//         const user = await prisma.user.findUnique({
//             where: { id: userId },
//         });

//         if (!user) {
//             return res.status(404).json({ error: 'User not found' });
//         }
//         if (user.credits <= 5) {
//             return res.status(403).json({ error: 'Insufficient credits' });
//         }
// //create new project
//         const project = await prisma.websiteProject.create({
//             data: {
//                 name : initial_prompt.length > 50 ? initial_prompt.substring(0,47) + '...' : initial_prompt,
//                 initial_prompt: initial_prompt ,
//                 userId
//             }
//         });

//         //update user total creations
//         await prisma.user.update({
//             where: { id: userId },
//             data: { totalCreation:  {increment: 1} }
//         });


//       await prisma.conversation.create({
//              data: {
//                 role: 'user',
//                 content : initial_prompt,
//                 projectId : project.id
//              }
//         });

//         await prisma.user.update({
//             where: { id: userId },
//             data: { credits:  {decrement: 5} }
//         });


//         // TODO: Fetch user credits from database here
//          res.json({ projectId : project.id});

//          //enhance user prompts 

//          const promptInhanceResponse = await openai.chat.completions.create({
//             model: "z-ai/glm-4.5-air:free",
//             messages: [
//                 {
//                     role: "system",
//                     content: `You are a prompt enhancement specialist. Take the user's website request and expand it into a detailed, comprehensive prompt that will help create the best possible website.
//                       Enhance this prompt by:
//     1. Adding specific design details (layout, color scheme, typography)
//     2. Specifying key sections and features
//     3. Describing the user experience and interactions
//     4. Including modern web design best practices
//     5. Mentioning responsive design requirements
//     6. Adding any missing but important elements

// Return ONLY the enhanced prompt, nothing else. Make it detailed but concise (2-3 paragraphs max).
// `
//                 },
//                 {
//                     role: "user",
//                     content: initial_prompt
//                 }
//             ],
//          });

//          const enhancedPrompt = promptInhanceResponse.choices[0].message.content;
//          await prisma.conversation.create({
//             data:{
//                 role: 'assistant',
//                 content : `i have enahanced your prompt to: "${enhancedPrompt}"`,
//                 projectId : project.id
//             }
//          })


//          await prisma.conversation.create({
//             data:{
//                 role: 'assistant',
//                 content : `now generating your website...`,
//                 projectId : project.id
//             }
//          })


//          //Generate website code 
//          const codeGenerationResponse = await openai.chat.completions.create({
//             model: "z-ai/glm-4.5-air:free",
//             messages: [{
//                 role: "system",
//                 content: `You are an expert web developer. Create a complete, production-ready, single-page website based on this request: "${enhancedPrompt}"

//     CRITICAL REQUIREMENTS:
//     - You MUST output valid HTML ONLY. 
//     - Use Tailwind CSS for ALL styling
//     - Include this EXACT script in the <head>: <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
//     - Use Tailwind utility classes extensively for styling, animations, and responsiveness
//     - Make it fully functional and interactive with JavaScript in <script> tag before closing </body>
//     - Use modern, beautiful design with great UX using Tailwind classes
//     - Make it responsive using Tailwind responsive classes (sm:, md:, lg:, xl:)
//     - Use Tailwind animations and transitions (animate-*, transition-*)
//     - Include all necessary meta tags
//     - Use Google Fonts CDN if needed for custom fonts
//     - Use placeholder images from https://placehold.co/600x400
//     - Use Tailwind gradient classes for beautiful backgrounds
//     - Make sure all buttons, cards, and components use Tailwind styling

//     CRITICAL HARD RULES:
//     1. You MUST put ALL output ONLY into message.content.
//     2. You MUST NOT place anything in "reasoning", "analysis", "reasoning_details", or any hidden fields.
//     3. You MUST NOT include internal thoughts, explanations, analysis, comments, or markdown.
//     4. Do NOT include markdown, explanations, notes, or code fences.

//     The HTML should be complete and ready to render as-is with Tailwind CSS.
// `
//             },
//             {
//                 role : 'user',
//                 content: enhancedPrompt || '',
//             }
//         ],

//          });

//          const code = codeGenerationResponse.choices[0].message.content || '';
//          if(!code){
//             await prisma.conversation.create({
//                 data: {
//                   role: 'assistant',
//                   content:
//                     'Unable to generate code please try again',
//                   projectId : project.id
//                 }
//               })
//               await prisma.user.update({
//                 where: { id: userId },
//                 data: { credits: { increment: 5 } }
//               })
//               return
//         }
//          const version = await prisma.version.create({
//             data: {
//               code: code
//                 .replace(/```[a-z]*\n?/gi, '')
//                 .replace(/```$/g, '')
//                 .trim(),
//               description: 'initial version',
//               projectId: project.id
//             }
//           })
          

//          await prisma.conversation.create({
//             data:{
//                 role: 'assistant',
//                 content : 'i have create your website! you can now preview it and request any chnages',
//                 projectId : project.id
//             }
//          })

//          await prisma.websiteProject.update({
//          where : {id:project.id},
//          data:{
//             current_code: code.replace(/```[a-z]*\n?/gi, '')
//             .replace(/```$/g, '')
//                 .trim(),
//                 current_version_index:version.id
//          }
//          })

//     } catch (error : any) {
//         if (userId) {
//             await prisma.user.update({
//                 where: {id:userId},
//                 data: {credits : {increment:5}}
//             });
//         }
//        console.log(error.code || error.message);
//         return res.status(500).json({ message: error.message || 'Internal server error' });
//     }
// }

// controllers/userController.ts


//new onw test
export const createUserProject = async (req: Request, res: Response) => {
    const userId = req.userId;
  
    try {
      const { initial_prompt } = req.body;
  
      /* -------------------- AUTH CHECK -------------------- */
      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
  
      if (!initial_prompt || !initial_prompt.trim()) {
        return res.status(400).json({ error: 'Prompt is required' });
      }
  
      const user = await prisma.user.findUnique({
        where: { id: userId },
      });
  
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
  
      if (user.credits < 5) {
        return res.status(403).json({ error: 'Insufficient credits' });
      }
  
      /* -------------------- CREATE PROJECT -------------------- */
      const project = await prisma.websiteProject.create({
        data: {
          name:
            initial_prompt.length > 50
              ? initial_prompt.substring(0, 47) + '...'
              : initial_prompt,
          initial_prompt,
          userId,
        },
      });
  
      /* -------------------- SAVE USER PROMPT -------------------- */
      await prisma.conversation.create({
        data: {
          role: 'user',
          content: initial_prompt,
          projectId: project.id,
        },
      });
  
      /* -------------------- UPDATE USER DATA -------------------- */
      await prisma.user.update({
        where: { id: userId },
        data: {
          credits: { decrement: 5 },
          totalCreation: { increment: 1 },
        },
      });
  
      /* =========================================================
         ✅ IMPORTANT UPDATE #1
         Respond IMMEDIATELY (DO NOT WAIT FOR AI)
         ========================================================= */
      res.status(201).json({ projectId: project.id });
  
      /* =========================================================
         ✅ IMPORTANT UPDATE #2
         Run AI generation in BACKGROUND
         ========================================================= */
      (async () => {
        try {
          /* ---------------- PROMPT ENHANCEMENT ---------------- */
          const enhanceResponse = await openai.chat.completions.create({
            model: 'z-ai/glm-4.5-air:free',
            messages: [
              {
                role: 'system',
                content:
                  'Enhance the website prompt. Return ONLY the enhanced prompt.',
              },
              {
                role: 'user',
                content: initial_prompt,
              },
            ],
          });
  
          const enhancedPrompt =
            enhanceResponse.choices?.[0]?.message?.content || initial_prompt;
  
          await prisma.conversation.create({
            data: {
              role: 'assistant',
              content: `I have enhanced your prompt:\n${enhancedPrompt}`,
              projectId: project.id,
            },
          });
  
          await prisma.conversation.create({
            data: {
              role: 'assistant',
              content: 'Now generating your website...',
              projectId: project.id,
            },
          });
  
          /* ---------------- WEBSITE GENERATION ---------------- */
          const codeResponse = await openai.chat.completions.create({
            model: 'z-ai/glm-4.5-air:free',
            messages: [
              {
                role: 'system',
                content: `
  Return ONLY valid HTML.
  Use Tailwind CSS via CDN.
  Single-page layout.
  No markdown.
  No explanation.
  No animations.
  `,
              },
              {
                role: 'user',
                content: enhancedPrompt,
              },
            ],
          });
  
          const code = codeResponse.choices?.[0]?.message?.content;
  
          if (!code) {
            throw new Error('HTML generation failed');
          }
  
          const cleanCode = code
            .replace(/```[a-z]*\n?/gi, '')
            .replace(/```$/g, '')
            .trim();
  
          /* ---------------- SAVE VERSION ---------------- */
          const version = await prisma.version.create({
            data: {
              code: cleanCode,
              description: 'Initial version',
              projectId: project.id,
            },
          });
  
          /* ---------------- UPDATE PROJECT ---------------- */
          await prisma.websiteProject.update({
            where: { id: project.id },
            data: {
              current_code: cleanCode,
              current_version_index: version.id,
            },
          });
  
          await prisma.conversation.create({
            data: {
              role: 'assistant',
              content:
                'Website created successfully! You can now preview and edit it.',
              projectId: project.id,
            },
          });
        } catch (err) {
          console.error('AI generation error:', err);
  
          /* ---------------- FAILURE MESSAGE ---------------- */
          await prisma.conversation.create({
            data: {
              role: 'assistant',
              content:
                'Website generation failed. Please try again later.',
              projectId: project.id,
            },
          });
  
          /* ---------------- REFUND CREDITS ---------------- */
          await prisma.user.update({
            where: { id: userId },
            data: { credits: { increment: 5 } },
          });
        }
      })();
    } catch (error: any) {
      console.error(error);
      return res
        .status(500)
        .json({ message: 'Internal server error' });
    }
};


  






//controller function to get single user project

// export const getUserProject = async (req: Request, res: Response) => {
//     try {
//         const userId = req.userId; // Use userId from extended Request type
//         if (!userId) {
//             return res.status(401).json({ error: 'Unauthorized' });
//         }

//         const {projectId} = req.params
//         const projects  = await prisma.websiteProject.findUnique({
//             where: { id : projectId, userId} ,
//             include: {
//                 conversation : {
//                     orderBy: { timestamp: 'asc' }
//                 },
//                 versions : {orderBy: { timestamp: 'desc' }}
//             }
//         })

       
//         // TODO: Fetch user credits from database here
//         res.json({ project: projects });

//     } catch (error : any) {
//         console.log(error.code || error.message);
//         return res.status(500).json({ message : error.message });
//     }
// }

//new one 2 
export const getUserProject = async (req: Request, res: Response) => {
    try {
      const userId = req.userId;
  
      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }
  
      const { projectId } = req.params;
  
      /* =====================================================
         ✅ UPDATED PART START
         ❌ findUnique → ✅ findFirst
         Reason: findUnique does NOT support multiple fields
      ===================================================== */
      const project = await prisma.websiteProject.findFirst({
        where: {
          id: projectId,
          userId: userId, // ownership check
        },
        include: {
          conversation: {
            orderBy: { timestamp: 'asc' },
          },
          versions: {
            orderBy: { timestamp: 'desc' },
          },
        },
      });
      /* =====================================================
         ✅ UPDATED PART END
      ===================================================== */
  
      if (!project) {
        return res.status(404).json({ error: 'Project not found' });
      }
  
      return res.json({ project });
  
    } catch (error: any) {
      console.error('getUserProject error:', error.message);
      return res.status(500).json({
        error: 'Failed to fetch project',
      });
    }
  };
  

export const getUserProjects = async (req: Request, res: Response) => {
    try {
        const userId = req.userId; // Use userId from extended Request type
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        
        const projects  = await prisma.websiteProject.findMany({
            where: {  userId} ,
            orderBy: {updatedAt: 'desc'}
        })
    
        // TODO: Fetch user credits from database here
        res.json({ project: projects });

    } catch (error : any) {
        console.log(error.code || error.message);
        return res.status(500).json({ message : error.message });
    }
}

//toggel project publish 
export const toggelPublish = async (req: Request, res: Response) => {
    try {
        const userId = req.userId; // Use userId from extended Request type
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

     const {projectId} = req.params;
     const project = await prisma.websiteProject.findUnique({
        where : {id: projectId, userId}
        
     })

     if(!project){
        return res.status(404).json({message : 'Project not found'})
     }

     await prisma.websiteProject.update({
        where : {id: projectId},
        data: {isPublished: !project.isPublished}
        
     })

         res.json({ message: project.isPublished? 'Project unpublished' : 'Project published successfully' });
    } catch (error : any) {
        console.log(error.code || error.message);
        return res.status(500).json({ message : error.message });
    }
}

//controller function to get creadits
export const purchaseCredits = async (req: Request, res: Response) => {

   try {
    interface Plan{
        credits : number
        amount : number
    }

    const plans = {
        basic: { credits: 100, amount: 5 },
        pro: { credits: 400, amount: 19 },
        enterprise: { credits: 1000, amount: 49 }
      } as const;
      

    const userId = req.userId;
    const {planId} = req.body as {planId : keyof typeof plans}

    const origin = req.headers.origin as string

    const plan : Plan = plans [planId]

    if(!plan){
        return res.status(404).json({message :  "Plan not found"})
    }

    const transition = await prisma.transaction.create({
        data: {
            userId: userId!,
            planId : req.body.planId,
            amount : plan.amount,
            credits : plan.credits
        }
    })

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string)

    const session = await stripe.checkout.sessions.create({
        success_url: `${origin}/loading`,
        cancel_url: `${origin}`,
        line_items: [
          {
            price_data:{
                currency : 'usd',
                product_data:{
                    name: `AiSiteBuilder - ${plan.credits} credits`
                },
                unit_amount:Math.floor(transition.amount) * 100
            },

            quantity:1
          },
        ],
        mode: 'payment',
        metadata: {
            transactionId: transition.id, // ✅
            appId: 'ai-site-builder'
          },
          
          expires_at: Math.floor(Date.now() / 1000) + 30 * 60

      });
      res.json({payment_link : session.url})
   } catch (error:any) {
    console.log(error.code || error.message);
    res.status(500).json({message : error.message})
   }
}

