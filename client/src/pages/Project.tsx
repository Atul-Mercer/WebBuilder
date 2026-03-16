import { use, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import type { Project as ProjectType } from '../types'
import {
  ArrowBigDownDashIcon,
  EyeIcon,
  EyeOffIcon,
  FullscreenIcon,
  LaptopIcon,
  Loader2Icon,
  MessageSquareIcon,
  SaveIcon,
  SmartphoneIcon,
  TableIcon,
  XIcon,
} from 'lucide-react'

import Sidebar from '../components/Sidebar'
import ProjectPreview, { type projectPreviewRef } from '../components/ProjectPreview'
import api from '@/configs/exios'
import { toast } from 'sonner'
import { authClient } from '@/lib/auth-client'
// import { set } from 'better-auth'

const Project = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { data: session, isPending } = authClient.useSession();
  const [project, setProject] = useState<ProjectType | null>(null);
  const [loading, setLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(true);
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'phone'>('desktop');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);


  const previewRef = useRef<projectPreviewRef>(null);

  const fetchProject = async () => {
    try {
      const { data } = await api.get(`/api/user/project/${projectId}`);
      setProject(data.project);
      setIsGenerating(data.project.current_code ? false : true);
      setLoading(false);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error.message);
      console.error('Error fetching project:', error);
    }
  };

  const saveProject = async () => {
    if(!previewRef.current)return
    const code = previewRef.current.getcode()
    if(!code)return;
    setIsSaving(true)
    try {
      const {data} = await api.put(`/api/project/save/${projectId}`, { code })

      toast.success(data.message)
    } catch (error:any) {
      toast.error(error?.response?.data?.message || error.message);
      console.error('Error fetching project:', error);
    }finally{
      setIsSaving(false)
    }
  };

  const DownloadCode = async () => {
    const code = previewRef.current?.getcode() || project?.current_code;
    if (!code) {
      if (isGenerating) {
        return;
      }
      return;
    }
    const element = document.createElement('a');
    const file = new Blob([code], { type: "text/html" });
    element.href = URL.createObjectURL(file);
    element.download = 'index.html';
    document.body.appendChild(element);
    element.click();
  };

  const togglePublish = async () => {
    try {
      const { data } = await api.get(
        `/api/user/publish-toggle/${projectId}`
      );
  
      toast.success(data.message);
  
      setProject(prev =>
        prev ? { ...prev, isPublished: !prev.isPublished } : null
      );
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error.message);
      console.error('Publish toggle error:', error);
    }
  };
  

  useEffect(() => {
    if (session?.user) {
      fetchProject();
    } else if (!isPending && !session?.user) {
      navigate('/');
      toast.error('You must be signed in to access projects');
    }
  }, [session?.user]);

  useEffect(() => {
    if (project && !project.current_code) {
      const intervalId = setInterval(fetchProject, 10000);
      return () => clearInterval(intervalId);
    }
  }, [project]);

  if (!project) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900 text-white">
        Project not found
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen w-full bg-gray-900 text-white">
      {/* Top Bar */}
      <div className="flex items-center gap-4 px-4 py-2 border-b border-gray-800">
        <img
          src="/favicon.svg"
          alt="logo"
          className="h-6 cursor-pointer"
          onClick={() => navigate('/')}
        />

        <div className="max-w-xs">
          <p className="text-sm truncate">{project.name}</p>
          <p className="text-xs text-gray-400">Previewing last saved version</p>
        </div>

        {/* Device Switch */}
        <div className="hidden sm:flex gap-2 bg-gray-950 p-1.5 rounded-md mx-auto">
          <SmartphoneIcon onClick={() => setDevice('phone')} className={`size-6 p-1 cursor-pointer ${device === 'phone' && 'bg-gray-700 rounded'}`} />
          <LaptopIcon onClick={() => setDevice('desktop')} className={`size-6 p-1 cursor-pointer ${device === 'desktop' && 'bg-gray-700 rounded'}`} />
          <TableIcon onClick={() => setDevice('tablet')} className={`size-6 p-1 cursor-pointer ${device === 'tablet' && 'bg-gray-700 rounded'}`} />
        </div>

        {/* Right Buttons */}
        <div className="flex items-center gap-2 ml-auto text-sm">
          <button onClick={saveProject} className="hidden sm:flex items-center gap-2 px-3 py-1 bg-gray-800 border border-gray-700 rounded">
            <SaveIcon size={16} /> Save
          </button>

          <Link to={`/preview/${project.id}`} target="_blank" className="flex items-center gap-2 px-3 py-1 border border-gray-700 rounded">
            <FullscreenIcon size={16} /> Preview
          </Link>

          <button onClick={DownloadCode} className="flex items-center gap-2 px-3 py-1 border border-gray-700 rounded">
            <ArrowBigDownDashIcon size={16} /> Download
          </button>

          <button onClick={togglePublish} className="px-3 py-1 bg-indigo-600 rounded flex items-center gap-2">
            {project.isPublished ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
            {project.isPublished ? 'Unpublish' : 'Publish'}
          </button>

          {/* Mobile Menu */}
          <div className="sm:hidden">
            {isMenuOpen ? (
              <XIcon onClick={() => setIsMenuOpen(false)} className="cursor-pointer" />
            ) : (
              <MessageSquareIcon onClick={() => setIsMenuOpen(true)} className="cursor-pointer" />
            )}
          </div>
        </div>
      </div>

      {/* Main Layout */}
      <div className="flex flex-1 overflow-hidden">
      <Sidebar
  isMenuOpen={isMenuOpen}
  project={project}
  isGenerating={isGenerating}
  setProject={setProject}               // ✅ FIX
  setIsGenerating={setIsGenerating}     // ✅ FIX
/>;


        <div className="flex-1 bg-gray-950 p-4 overflow-auto">
         <ProjectPreview ref={previewRef} project={project} isGenerating={isGenerating} device={device} showEditorPanel={true} />
        </div>
      </div>
    </div>
  );
};

export default Project;
