import { useEffect, useState, version } from "react";
import { useParams } from "react-router-dom";
import { Loader2Icon } from "lucide-react";
import ProjectPreview from "../components/ProjectPreview";
import type { Project } from "../types";
import api from "@/configs/exios";
import type { Version } from "@/assets";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
//assets


const Preview = () => {
  const { data: session, isPending } = authClient.useSession();

  const {projectId, versionId} = useParams();
  const [code, setCode] = useState(' ');
    const [loading, setLoading] = useState(true);

      const fetchCode = async () => {
        try {
          const {data} = await api.get(`/api/project/preview/${projectId}`)
          setCode(data.project.current_code)
          if(versionId){
            data.project.version.forEach((version : Version) =>{
              if (version.id === versionId) {

                setCode(version.code)
              }
            })
          }
          setLoading(false)
        } catch (error:any) {
          toast.error(error?.response?.data?.message || error.message);
          console.error('Error fetching project:', error);
        }
      }


      useEffect (() => {
        if (!isPending && session?.user) {

          fetchCode();
        }
        
      }, [session, isPending]);



      if(loading){
        return (
          <div className="flex items-center justify-center h-screen">
            <Loader2Icon className="size-7 animate-spin text-indigo-200" />
          </div> 
        )
      }
    
    


  return (
    <div className="h-screen">
      {code && <ProjectPreview project={{current_code : code} as Project } isGenerating
      ={false} showEditorPanel={false}/>}
    </div>
  )
}

export default Preview