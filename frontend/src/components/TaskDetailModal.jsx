import React from 'react'

export default function TaskDetailModal({task, onClose}) {
    if(!task) return null;
  return (
    <div onClick={onClose} className='fixed inset-0 bg-black/50 flex items-center justify-center z-50'>
        <div onClick={(e) => e.stopPropagation()} className='bg-card rounded-xl p-6 w-full max-w-2xl'>
            <div className="flex justify-between items-center mb-4">
  <h2 className="font-semibold text-lg">{task.title}</h2>
  <button onClick={onClose} className="text-muted-foreground hover:text-foreground cursor-pointer">✕</button>
</div>
        <div className='grid grid-cols-3 gap-6'>
          {/*right side*/}
          <div className='col-span-2'>
            <p className='text-xs text-muted-foreground font-bold mb-1 mt-2'>Description</p>
            <div className='border rounded-md p-2'>
            <p className='text-sm'>{task.description}</p>
            </div>
          <div>
            <p className='text-xs text-muted-foreground font-bold mb-1 mt-2'>Status</p>
            <div className='border rounded-md p-2'>
            <p className='text-sm'>{task.status}</p>
            </div>
          </div>
          </div>
          {/*left side*/}
          <div>
            <p className='text-xs text-muted-foreground font-bold mb-1'>PRIORITY</p>
            <span className={`px-2 py-1 rounded text-xs font-medium ${
              task.priority === "high" ? "text-orange-600 bg-orange-100" :
              task.priority === "med" ? "text-yellow-600 bg-yellow-100" :
              "text-blue-600 bg-blue-100"
            }`}>
              {task.priority}
            </span>

            <p className='text-xs text-muted-foreground font-bold mb-1 mt-3'>ASSIGNED TO</p>
            <p className='text-sm'>
              <span className='border font-bold text-purple-900 border-purple-900 rounded-full p-1 bg-accent'>AM</span> Aneeba
            </p> 

            <p className='text-xs text-muted-foreground font-bold mb-1 mt-3'>PROJECT</p>
            <p className='text-sm bg-accent font-bold rounded-sm pl-1'>{task.project.name}</p>

            <p className='text-xs text-muted-foreground font-bold mb-1 mt-3'>DUE DATE</p>
            <p className='text-sm text-red-500'>
              {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No due date"}
            </p>

            <p className='text-xs text-muted-foreground font-bold mb-1 mt-3'>CREATED BY</p>
            <p className='text-sm'>
              <span className='border font-bold text-purple-900 border-purple-900 rounded-full p-1 bg-accent'>ZK</span> Zain K.
            </p> 

            <p className='text-xs text-muted-foreground font-bold mb-1 mt-3'>CREATED</p>
            <p className='text-sm'>
              June 29, 2026
            </p> 
          </div> 
        </div>
        </div>
    </div>
  )
}
