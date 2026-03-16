import { X } from 'lucide-react'
import React, { useEffect, useState } from 'react'

interface EditorPannelProps {
  selectedElement: {
    tagname: string
    classname: string
    text : string
    style: {
        padding: string
        margin: string
        color: string
        backgroundColor: string
        fontSize: string
        
    }
  }| null 
  onupdate: (newProps: any) => void
  onclose: () => void
}

const EditorPannel = ({selectedElement,onupdate,onclose} : EditorPannelProps) => {

    const [values , setValues] = useState(selectedElement)
    useEffect(() => {
        setValues(selectedElement)
    }, [selectedElement])

    if(!selectedElement || !values) return null

    const handlechange = (field: string, value: string) => {
        const newValues = {...values, [field]: value}
        if(field in values.style){
            newValues.style = {...values.style, [field]: value}
        }
        setValues(newValues)
        onupdate({[field]: value})
    }

    const handleStylechange = (stylename: string, value: string) => {
        const newValues = {...values.style, [stylename]: value}
        setValues({...values, style: newValues})
        onupdate({style: {[stylename]: value}})
    }

  return (
    <div className='absolute top-4 right-4 w-80 h-full bg-white rounded-lg shadow-xl border 
    border-gray-200 p-4 z-50 animate-fade-in fade-in '>
        <div>
            <h3 className='font-semisolid text-gray-800'>
                Edit Element 
            </h3>
            <button onClick={onclose} className='p-1 hover:bg-gray-100 rounded-full'>
                <X className='w-4 h-4 text-gray-400'/> 
            </button>
        </div>
        <div className='space-y-4 text-black'>
            <div>
                <label className='text-sm block mb-1 font-medium text-gray-500'>Text Content</label>
                <textarea value={values.text} onChange={(e) => handlechange('text', e.target.value)} className='w-full text-sm p-2 border border-gray-400 rounded-md
                focus:ring-2 focuse-ring-indigo-500 outline-none min-h-20'/>
            </div>
            <div>
            <label className='text-sm block mb-1 font-medium text-gray-500'>Class name </label>
                <input type='text' value={values.classname  || " "} onChange={(e) => handlechange('classname', e.target.value)} className='w-full text-sm p-2 border border-gray-400 rounded-md
                focus:ring-2 focus:ring-indigo-500 outline-none '/>
            </div>
            <div className='grid grid-cols-2 gap-3'>
                 <div>
                 <label className='block text-xs font-medium text-gray-500 mb-1'>Padding </label>
                 <input type='text' value={values.style.padding} 
                   onChange={(e) =>
                  handleStylechange('padding', e.target.value)} 
                  className='w-full text-sm p-2 border border-gray-400 rounded-md
                 focus:ring-2 focus:ring-indigo-500 outline-none '/>
                 </div>
                 <div>
                 <label className='block text-xs font-medium text-gray-500 mb-1'>Margin </label>
                 <input type='text' value={values.style.margin} 
                   onChange={(e) =>
                  handleStylechange('margin', e.target.value)} 
                  className='w-full text-sm p-2 border border-gray-400 rounded-md
                 focus:ring-2 focus:ring-indigo-500 outline-none '/>
                 </div>
            </div>
            <div className='grid grid-cols-2 gap-3'>
               <div>
                 <label className='block text-xs font-medium text-gray-500 mb-1'>Font Size </label>
                 <input type='text' value={values.style.fontSize} 
                   onChange={(e) =>
                  handleStylechange('fontSize', e.target.value)} 
                  className='w-full text-sm p-2 border border-gray-400 rounded-md
                 focus:ring-2 focus:ring-indigo-500 outline-none '/>
               </div>
            </div>
            <div className='grid grid-cols-2 gap-3'>
               <div>
                 <label className='block text-xs font-medium text-gray-500 mb-1'>Background </label>
                 <div className='flex items-center gap-2 border border-gray-400 p-1 rounded-md'>
                 <input type='color' value={values.style.backgroundColor === 'rgba(0, 0, 0, 0)' ? '#ffffff' : values.style.backgroundColor} 
                   onChange={(e) =>
                  handleStylechange('backgroundColor', e.target.value)} 
                  className='w-6 h-6 rounded cursor-pointer '/>
                   <span className='text text-xs text-gray-600 truncate'>{values.style.backgroundColor}</span>
                 </div>
               </div>

               <div>
                 <label className='block text-xs font-medium text-gray-500 mb-1'>Text Color </label>
                 <div className='flex items-center gap-2 border border-gray-400 p-1 rounded-md'>
                 <input type='color' value={values.style.color} 
                   onChange={(e) =>
                  handleStylechange('color', e.target.value)} 
                  className='w-6 h-6 rounded cursor-pointer '/>
                  <span className='text text-xs text-gray-600 truncate'>{values.style.backgroundColor}</span>
                 </div>
               </div>
           </div>
       </div>

    </div>
  )
}

export default EditorPannel