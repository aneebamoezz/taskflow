import api from '@/api/axios';
import { MoreVerticalIcon, PenIcon, Trash2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';

export default function TaskDetailModal({ task, onClose, onCommentAdded  }) {
  
  const [commentText, setCommentText] = useState("");
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editText, setEditText] = useState("");
  const [showAllComments, setShowAllComments] = useState(false);
  const [openCommentId, setOpenCommentId] = useState(null);

  useEffect(() => {
    const handleClickOutside = () => setOpenCommentId(null);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside)
  }, []);

  const handleDeleteComment = async (commentId) => {
  try {
    await api.delete(`/tasks/${task._id}/comments/${commentId}`);
    setOpenCommentId(null);
    onCommentAdded();
  } catch (err) {
    console.log("Error:", err);
  }
}

  const handleEditComment = async (commentId) => {
  try {
    await api.patch(`/tasks/${task._id}/comments/${commentId}`, { text: editText });
    setEditingCommentId(null);
    setEditText("");
    onCommentAdded();
  } catch (err) {
    console.log("Error:", err);
  }
}

  const handelComment = async () => {
    if (commentText === "") return;
    
    try {
      await api.post(`/tasks/${task._id}/comments`, { text: commentText });
      setCommentText("");
      onCommentAdded();
    } catch (err) {
      console.log("Error:", err);
    }
  }
  if (!task) return null;
  return (
    <div onClick={onClose} className='fixed inset-0 bg-black/50 ml-auto z-50 backdrop-blur-sm'>
      <div onClick={(e) => e.stopPropagation()} className='bg-card h-full w-full max-w-3xl ml-auto overflow-y-auto p-6 shadow-2xl border-l'>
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
            <div className='mt-4 border-t pt-4'>
              <p className='text-xs text-muted-foreground font-bold pb-3'>Activity</p>
            {task.activity.map((activity) => (
              <div key={activity._id} className='flex gap-2 mb-2'>
                <span className='w-6 h-6 rounded-full bg-accent flex items-center justify-center text-xs font-bold flex-shrink-0'>
                  {activity.user?.name?.charAt(0)}
                </span>
                <div>
                  <p className='text-xs'>{activity.action}</p>
                  <p className='text-xs text-muted-foreground'>
                    {new Date(activity.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
            </div>
          </div>
          {/*left side*/}
          <div>
            <p className='text-xs text-muted-foreground font-bold mb-1'>PRIORITY</p>
            <span className={`px-2 py-1 rounded text-xs font-medium ${task.priority === "high" ? "text-orange-600 bg-orange-100" :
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
            <div>
              {(showAllComments ? task.comments : task.comments.slice(0, 3)).map((comment) => (
                <div key={comment._id} className='border rounded-md mb-3 relative'>
                  {/* Header */}
                  <div className='flex items-center justify-between px-3 py-2 bg-accent/50 rounded-t-md border-b'>
                    <div className='flex items-center gap-2'>
                      <span className='w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold'>
                        {comment.user?.name?.charAt(0)}
                      </span>
                      <p className='text-xs font-bold'>{comment.user?.name}</p>
                      <p className='text-xs text-muted-foreground'>
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    {/* 3 dots */}
                    <button onClick={(e) => {e.stopPropagation(); setOpenCommentId(openCommentId === comment._id ? null : comment._id)}}
                      className="text-muted-foreground hover:text-foreground p-1 rounded hover:bg-accent">
                      <MoreVerticalIcon size={14} />
                    </button>
                    {openCommentId === comment._id && (
                      <>  
                        <div 
                            className='whitespace-pre-line fixed inset-0 z-10' 
                            onClick={() => setOpenCommentId(null)}
                          />
                        <div className='absolute right-0 top-8 bg-card border rounded-md shadow-md z-20 w-28'>
                          <div onClick={() => {setEditingCommentId(comment._id); setEditText(comment.text); setOpenCommentId(null)}} className='flex items-center px-3 py-2 hover:bg-accent gap-2 cursor-pointer'>
                            <PenIcon size={12} />
                            <span className='text-xs'>Edit</span>
                          </div>
                          <div onClick={() => handleDeleteComment(comment._id)} 
                            className='flex items-center px-3 py-2 hover:bg-accent gap-2 cursor-pointer'>
                            <Trash2 size={12} className='text-red-500' />
                            <span className='text-xs text-red-500'>Delete</span>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                  {/* Comment text */}
                  {editingCommentId === comment._id ? (
                    <div className='flex gap-2 p-2'>
                      <input value={editText} onChange={(e) => setEditText(e.target.value)} 
                      className='border rounded-md px-2 py-1 text-sm flex-1'
                      />
                      <button onClick={() => handleEditComment(comment._id)} className='bg-primary text-primary-foreground px-2 py-1 rounded text-xs'>Save</button>
                      <button onClick={() => handleEditComment(comment._id)} className='border px-2 py-1 rounded text-xs'>Cancel</button>
                    </div>
                  ) : (
                    <p className='break-words text-sm px-3 py-2'>{comment.text}</p>
                  )}
                </div>
              ))}
              {task.comments.length > 3 && (
                <button 
                  onClick={() => setShowAllComments(!showAllComments)}
                  className='text-xs text-primary hover:underline mt-1 cursor-pointer'
                >
                  {showAllComments ? "Show less" : `Show ${task.comments.length - 3} more`}
                </button>
              )}
            </div>
          <div className='border rounded-md w-full p-2'>
            <p className='text-xs text-muted-foreground font-bold pb-3'>Comments</p>
              {/* Input box */}
              <div className='flex gap-2 mt-3'>
                <textarea 
                  value={commentText} 
                  onChange={(e) => setCommentText(e.target.value)}
                  onInput={(e) => {
                    e.target.style.height = 'auto';
                    e.target.style.height = e.target.scrollHeight + 'px';
                  }}
                  placeholder='Add a comment...' 
                  className='border rounded-md px-3 py-1.5 text-sm flex-1 resize-none overflow-hidden' 
                  rows={1}
                />
                <button 
                  onClick={handelComment} 
                  className='bg-primary text-primary-foreground px-3 py-1.5 rounded-md text-sm cursor-pointer flex-shrink-0 self-end'
                >
                  Send
                </button>
              </div>
          </div>
      </div>
    </div>
  )
}
