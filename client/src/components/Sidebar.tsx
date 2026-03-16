// import { useEffect, useRef, useState } from 'react'
// import type { Project, Message, Version } from '../types'
// import { BotIcon, EyeIcon, Loader2Icon, SendIcon, UserIcon } from 'lucide-react'
// import { Link as RouterLink } from 'react-router-dom'
// import api from '@/configs/exios'
// import { toast } from 'sonner'

// interface SidebarProps {
//   isMenuOpen: boolean
//   project: Project
//   isGenerating: boolean
// }

// const Sidebar = ({ isMenuOpen, project, isGenerating }: SidebarProps) => {
//   const messageRef = useRef<HTMLDivElement>(null)
//   const [input, setInput] = useState('')

//   const fetchProject = async (params:type) =>{
//       try {
//         const { data} = await api.get(`/api/user/project/${project.id}`)
//          setProject(data.project)
//       } catch (error) {
//         toast.error(error?.response?.data?.message || error.message)
//         console.log(error)
        
//       }
//   }

//   const handleRollback = async (versionId: string) => {
//     try {
//         const confirm = window.confirm('Are you sure you want to roll back to this version ?')
//         if(!confirm) return;
//         setIsGenerating (true)
//         const {data} = await api.get(`/api/rollback/project/${project.id}/${versionId}`)
//         const {data : data2} = await api.get(`/api/rollback/project/${project.id}`)
//         toast.success(data.message)
//         setProject(data2.project)
//         setIsGenerating(false)
//     } catch (error:any) {
//         setIsGenerating(false)
//         toast.error(error?.response?.data?.message || error.message)
//         console.log(error)
        
//     }
//   }

//   const handleRevison = async (e: React.FormEvent) ={
//     e.preventDefault()
//     let interval : number | undefined
//     try {
//         isGenerating(true)
//         interval = setInterval(() ={
//            fetchProject();
//         },10000)
//         const {data} = await api.post(`/api/project/revision/${project.id}`, {
//             message : input
//         })
//         fetchProject();
//         toast.success(data.message)
//         setInput('')
//         clearInterval(interval)
//         setIsGenerating(false)
//     } catch (error:any) {
//         setIsGenerating(false)
//         toast.error(error?.response?.data?.message || error.message)
//         console.log(error)
//         clearInterval(interval)
//     }
   

// }


//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault()
//     if (!input.trim()) return

//     console.log('Send message:', input)
//     setInput('')
//   }

//   useEffect(() => {
//     messageRef.current?.scrollIntoView({ behavior: 'smooth' })
//   }, [project.conversation.length, isGenerating])

//   return (
//     <div
//       className={`
//         w-80 h-full bg-gray-900 border-r border-gray-800
//         transition-transform duration-300
//         max-sm:absolute max-sm:z-50
//         ${isMenuOpen ? 'max-sm:-translate-x-full' : 'max-sm:translate-x-0'}
//       `}
//     >
//       <div className="flex flex-col h-full">
//         {/* Messages */}
//         <div className="flex-1 overflow-auto no-scrollbar px-3 py-4 space-y-4">
//           {[...project.conversation, ...project.versions]
//             .sort(
//               (a, b) =>
//                 new Date(a.timestamp).getTime() -
//                 new Date(b.timestamp).getTime()
//             )
//             .map(item => {
//               if ('content' in item) {
//                 const msg = item as Message
//                 const isUser = msg.role === 'user'

//                 return (
//                   <div
//                     key={msg.id}
//                     className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
//                   >
//                     {!isUser && (
//                       <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center">
//                         <BotIcon size={16} />
//                       </div>
//                     )}

//                     <div
//                       className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm leading-relaxed
//                         ${
//                           isUser
//                             ? 'bg-indigo-600 text-white rounded-tr-none'
//                             : 'bg-gray-800 text-gray-100 rounded-tl-none'
//                         }`}
//                     >
//                       {msg.content}
//                     </div>

//                     {isUser && (
//                       <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center">
//                         <UserIcon size={16} />
//                       </div>
//                     )}
//                   </div>
//                 )
//               }

//               const ver = item as Version
//               return (
//                 <div key={ver.id} className="bg-gray-800 p-3 rounded-xl text-sm">
//                   <p className="text-xs text-gray-400">
//                     {new Date(ver.timestamp).toLocaleString()}
//                   </p>

//                   <div className="flex justify-between items-center mt-2">
//                     <button
//                       onClick={() => handleRollback(ver.id)}
//                       className="text-xs px-2 py-1 bg-gray-700 rounded"
//                     >
//                       Rollback
//                     </button>

//                     <RouterLink
//                       to={`/preview/${project.id}/${ver.id}`}
//                       target="_blank"
//                     >
//                       <EyeIcon className="size-5 p-1 bg-gray-700 rounded" />
//                     </RouterLink>
//                   </div>
//                 </div>
//               )
//             })}

//           {isGenerating && (
//             <div className="flex gap-2 items-center">
//               <BotIcon size={18} />
//               <Loader2Icon className="animate-spin" />
//             </div>
//           )}

//           <div ref={messageRef} />
//         </div>

//         {/* Input */}
//         <form onSubmit={handleSubmit} className="p-3 border-t border-gray-800 relative">
//           <textarea
//             rows={3}
//             value={input}
//             onChange={e => setInput(e.target.value)}
//             placeholder="Describe your website or request changes..."
//             className="w-full bg-gray-800 text-sm p-3 pr-12 rounded-lg resize-none outline-none"
//             disabled={isGenerating}
//           />

//           <button
//             type="submit"
//             disabled={isGenerating || !input.trim()}
//             className="absolute bottom-5 right-5 rounded-full
//               bg-gradient-to-r from-indigo-500 to-indigo-600
//               hover:from-indigo-600 hover:to-indigo-700
//               p-2 text-white disabled:opacity-50"
//           >
//             {isGenerating ? (
//               <Loader2Icon className="animate-spin size-5" />
//             ) : (
//               <SendIcon className="size-5" />
//             )}
//           </button>
//         </form>
//       </div>
//     </div>
//   )
// }

// export default Sidebar


import { useEffect, useRef, useState } from 'react'
import type { Project, Message, Version } from '../types'
import {
  BotIcon,
  EyeIcon,
  Loader2Icon,
  SendIcon,
  UserIcon,
} from 'lucide-react'
import { Link as RouterLink } from 'react-router-dom'
import api from '@/configs/exios'
import { toast } from 'sonner'

/* ===================== PROPS ===================== */
interface SidebarProps {
  isMenuOpen: boolean
  project: Project
  isGenerating: boolean

  // ✅ FIX: these MUST come from Project.tsx
  setProject: (project: Project) => void
  setIsGenerating: (val: boolean) => void
}

/* ===================== COMPONENT ===================== */
const Sidebar = ({
  isMenuOpen,
  project,
  isGenerating,
  setProject,
  setIsGenerating,
}: SidebarProps) => {
  const messageRef = useRef<HTMLDivElement>(null)
  const [input, setInput] = useState('')

  /* ===================== FETCH PROJECT ===================== */
  // ✅ FIX: reusable fetch function
  const fetchProject = async () => {
    try {
      const { data } = await api.get(`/api/user/project/${project.id}`)
      setProject(data.project)
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error.message)
    }
  }

  /* ===================== ROLLBACK ===================== */
  // ✅ FIX: correct endpoint + state handling
  const handleRollback = async (versionId: string) => {
    const confirm = window.confirm(
      'Are you sure you want to roll back to this version?'
    )
    if (!confirm) return

    try {
      setIsGenerating(true)

      await api.get(`/api/project/rollback/${project.id}/${versionId}`)
      await fetchProject()

      toast.success('Version rolled back successfully')
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error.message)
    } finally {
      setIsGenerating(false)
    }
  }

  /* ===================== REVISION (SEND BUTTON) ===================== */
  // ✅ FIX: this is what Send button triggers
  const handleRevision = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return

    setIsGenerating(true)

    // ✅ FIX: poll project while AI is generating
    const interval = setInterval(fetchProject, 8000)

    try {
      const { data } = await api.post(
        `/api/project/revision/${project.id}`,
        { message: input }
      )

      toast.success(data.message)
      setInput('')
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error.message)
    } finally {
      clearInterval(interval)
      setIsGenerating(false)
      fetchProject()
    }
  }

  /* ===================== AUTO SCROLL ===================== */
  useEffect(() => {
    messageRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [project.conversation.length, project.versions.length, isGenerating])

  /* ===================== UI ===================== */
  return (
    <div
      className={`
        w-80 h-full bg-gray-900 border-r border-gray-800
        transition-transform duration-300
        max-sm:absolute max-sm:z-50
        ${isMenuOpen ? 'max-sm:-translate-x-full' : 'max-sm:translate-x-0'}
      `}
    >
      <div className="flex flex-col h-full">
        {/* ===================== CHAT ===================== */}
        <div className="flex-1 overflow-auto px-3 py-4 space-y-4">
          {[...project.conversation, ...project.versions]
            .sort(
              (a, b) =>
                new Date(a.timestamp).getTime() -
                new Date(b.timestamp).getTime()
            )
            .map(item => {
              /* -------- MESSAGES -------- */
              if ('content' in item) {
                const msg = item as Message
                const isUser = msg.role === 'user'

                return (
                  <div
                    key={msg.id}
                    className={`flex gap-3 ${
                      isUser ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {!isUser && (
                      <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center">
                        <BotIcon size={16} />
                      </div>
                    )}

                    <div
                      className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm
                        ${
                          isUser
                            ? 'bg-indigo-600 text-white rounded-tr-none'
                            : 'bg-gray-800 text-gray-100 rounded-tl-none'
                        }`}
                    >
                      {msg.content}
                    </div>

                    {isUser && (
                      <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center">
                        <UserIcon size={16} />
                      </div>
                    )}
                  </div>
                )
              }

              /* -------- VERSIONS -------- */
              const ver = item as Version
              return (
                <div
                  key={ver.id}
                  className="bg-gray-800 p-3 rounded-xl text-sm"
                >
                  <p className="text-xs text-gray-400">
                    {new Date(ver.timestamp).toLocaleString()}
                  </p>

                  <div className="flex justify-between mt-2">
                    <button
                      onClick={() => handleRollback(ver.id)}
                      className="text-xs px-2 py-1 bg-gray-700 rounded"
                    >
                      Rollback
                    </button>

                    <RouterLink
                      to={`/preview/${project.id}/${ver.id}`}
                      target="_blank"
                    >
                      <EyeIcon className="size-5 p-1 bg-gray-700 rounded" />
                    </RouterLink>
                  </div>
                </div>
              )
            })}

          {/* ===================== LOADING ===================== */}
          {isGenerating && (
            <div className="flex gap-2 items-center text-gray-400">
              <BotIcon size={18} />
              <Loader2Icon className="animate-spin" />
            </div>
          )}

          <div ref={messageRef} />
        </div>

        {/* ===================== INPUT ===================== */}
        <form
          onSubmit={handleRevision}
          className="p-3 border-t border-gray-800 relative"
        >
          <textarea
            rows={3}
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Describe your website or request changes..."
            className="w-full bg-gray-800 text-sm p-3 pr-12 rounded-lg resize-none outline-none"
            disabled={isGenerating}
          />

          <button
            type="submit"
            disabled={isGenerating || !input.trim()}
            className="absolute bottom-5 right-5 rounded-full
              bg-gradient-to-r from-indigo-500 to-indigo-600
              p-2 text-white disabled:opacity-50"
          >
            {isGenerating ? (
              <Loader2Icon className="animate-spin size-5" />
            ) : (
              <SendIcon className="size-5" />
            )}
          </button>
        </form>
      </div>
    </div>
  )
}

export default Sidebar





