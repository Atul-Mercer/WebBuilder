import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import type { Project } from '../types'
import { iframeScript } from '../assets/assets'
import EditorPannel from './EditorPannel'
import LoaderStep from './LoaderStep'

export interface projectPreviewRef {
  getcode: () => string | undefined
}

interface projectPreviewProps {
  project: Project
  isGenerating: boolean
  device?: 'desktop' | 'phone' | 'tablet'
  showEditorPanel?: boolean
}

const ProjectPreview = forwardRef<projectPreviewRef, projectPreviewProps>(
  ({ project, isGenerating, device = 'desktop', showEditorPanel = true }, ref) => {
    const iframeRef = useRef<HTMLIFrameElement>(null)
    const [selectedElement, setSelectedElement] = useState<any>(null)

    const resolutions = {
      desktop: 'w-full',
      tablet: 'w-[768px]',
      phone: 'w-[412px]',
    }

    useImperativeHandle(ref, () =>({
        getcode: ()=>{
            const doc = iframeRef.current?.contentDocument;
            if(!doc) return undefined

            doc.querySelectorAll('.ai-selected-element,[data-ai-selected]').forEach
            ((el)=>{
                el.classList.remove('ai-selected-element ');
                el.removeAttribute('data-ai-selected');
                (el as HTMLElement).style.outline = '';


            })

            const previewStyle = doc.getElementById('ai-preview-style');
            if(previewStyle)previewStyle.remove();
            
            const previewScript = doc.getElementById('ai-preview-style');
            if(previewScript) previewScript.remove()

                const html = doc.documentElement.outerHTML;
                return html
        }
    }))

    /* -------- receive messages from iframe -------- */
    useEffect(() => {
      const handleMessage = (event: MessageEvent) => {
        if (!event.data?.type) return

        if (event.data.type === 'elementSelected') {
          const el = event.data.payload
          setSelectedElement({
            tagname: el.tagName,
            classname: el.className,
            text: el.text,
            style: el.style
          })
        }

        if (event.data.type === 'clearSelection') {
          setSelectedElement(null)
        }
      }

      window.addEventListener('message', handleMessage)
      return () => window.removeEventListener('message', handleMessage)
    }, [])

    /* -------- send updates to iframe -------- */
    const handleUpdate = (updates: any) => {
      iframeRef.current?.contentWindow?.postMessage(
        { type: 'updateElement', payload: updates },
        '*'
      )
    }

    const injectPreview = (html: string) => {
      if (!html) return ''
      if (!showEditorPanel) return html

      return html.includes('</body>')
        ? html.replace('</body>', iframeScript + '</body>')
        : html + iframeScript
    }

    return (
      <div className="relative w-full h-full bg-gray-950 overflow-hidden flex justify-center">
        {project.current_code ? (
          <>
            <iframe
              ref={iframeRef}
              title="Project Preview"
              srcDoc={injectPreview(project.current_code)}
              sandbox="allow-scripts allow-same-origin"
              className={`
                h-full
                ${resolutions[device]}
                ${device === 'desktop' ? '' : 'mx-auto'}
                transition-all duration-300
              `}
            />

            {showEditorPanel && selectedElement && (
              <EditorPannel
                selectedElement={selectedElement}
                onupdate={handleUpdate}
                onclose={() => {
                  setSelectedElement(null)
                  iframeRef.current?.contentWindow?.postMessage(
                    { type: 'clearSelection' },
                    '*'
                  )
                }}
              />
            )}
          </>
        ) : isGenerating &&  (
          <LoaderStep/>
        ) }
      </div>
    )
  }
)

export default ProjectPreview
