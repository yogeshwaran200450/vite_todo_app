import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [tasks, setTasks] = useState([])
  const [taskInput, setTaskInput] = useState('')
  const [filter, setFilter] = useState('all')
  const [undoneTasks, setUndoneTasks] = useState(new Set())
  
  // Load tasks from localStorage on initial render
  useEffect(() => {
    const savedTasks = JSON.parse(localStorage.getItem('react-todos'))
    if (savedTasks) {
      setTasks(savedTasks)
    }
    
    const savedUndoneTasks = JSON.parse(localStorage.getItem('react-undone-todos'))
    if (savedUndoneTasks) {
      setUndoneTasks(new Set(savedUndoneTasks))
    }
  }, [])
  
  // Save tasks to localStorage whenever tasks change
  useEffect(() => {
    localStorage.setItem('react-todos', JSON.stringify(tasks))
    localStorage.setItem('react-undone-todos', JSON.stringify(Array.from(undoneTasks)))
  }, [tasks, undoneTasks])
  
  const addTask = () => {
    if (taskInput.trim()) {
      const newTask = {
        id: Date.now(),
        text: taskInput.trim(),
        completed: false
      }
      setTasks([...tasks, newTask])
      setTaskInput('')
    }
  }
  
  const toggleTask = (id) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ))
    
    // Remove from undone tasks if it's there
    if (undoneTasks.has(id)) {
      const newUndoneTasks = new Set(undoneTasks)
      newUndoneTasks.delete(id)
      setUndoneTasks(newUndoneTasks)
    }
  }
  
  const deleteTask = (id) => {
    setTasks(tasks.filter(task => task.id !== id))
    
    // Remove from undone tasks if it's there
    if (undoneTasks.has(id)) {
      const newUndoneTasks = new Set(undoneTasks)
      newUndoneTasks.delete(id)
      setUndoneTasks(newUndoneTasks)
    }
  }
  
  const clearCompleted = () => {
    setTasks(tasks.filter(task => !task.completed))
    
    // Clean up undone tasks for tasks that no longer exist
    const newUndoneTasks = new Set()
    undoneTasks.forEach(id => {
      if (tasks.some(task => task.id === id && !task.completed)) {
        newUndoneTasks.add(id)
      }
    })
    setUndoneTasks(newUndoneTasks)
  }
  
  const undoTask = (id) => {
    if (undoneTasks.has(id)) {
      // Remove the strikethrough if already undone
      const newUndoneTasks = new Set(undoneTasks)
      newUndoneTasks.delete(id)
      setUndoneTasks(newUndoneTasks)
    } else {
      // Add strikethrough (no auto-removal)
      setUndoneTasks(new Set(undoneTasks).add(id))
    }
  }
  
  const filteredTasks = tasks.filter(task => {
    if (filter === 'active') return !task.completed
    if (filter === 'completed') return task.completed
    return true
  })
  
  const activeTasksCount = tasks.filter(task => !task.completed).length
  const completedTasksCount = tasks.filter(task => task.completed).length
  
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      addTask()
    }
  }
  
  return (
    <div className="container">
      <div className="app-header">
        <h1>React Todo App with Undo</h1>
        <p>Manage your tasks efficiently</p>
      </div>
      
      <div className="todo-app">
        <div className="input-section">
          <input
            type="text"
            className="task-input"
            placeholder="Enter a new task..."
            value={taskInput}
            onChange={(e) => setTaskInput(e.target.value)}
            onKeyPress={handleKeyPress}
          />
          <button className="add-btn" onClick={addTask}>
            Add Task
          </button>
        </div>
        
        <div className="filter-buttons">
          <button 
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button 
            className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
            onClick={() => setFilter('active')}
          >
            Active
          </button>
          <button 
            className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
            onClick={() => setFilter('completed')}
          >
            Completed
          </button>
        </div>
        
        {filteredTasks.length > 0 ? (
          <ul className="todo-list">
            {filteredTasks.map(task => (
              <li key={task.id} className={`todo-item ${task.completed ? 'completed' : ''} ${undoneTasks.has(task.id) ? 'undone' : ''}`}>
                <input
                  type="checkbox"
                  className="checkbox"
                  checked={task.completed}
                  onChange={() => toggleTask(task.id)}
                />
                <span className="todo-text">{task.text}</span>
                <div className="todo-actions">
                  <button 
                    className="undo-btn"
                    onClick={() => undoTask(task.id)}
                    title={undoneTasks.has(task.id) ? "Redo task" : "Mark as undone"}
                  >
                    {undoneTasks.has(task.id) ? "Redo" : "Undo"}
                  </button>
                  <button 
                    className="delete-btn"
                    onClick={() => deleteTask(task.id)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty-state">
            <p>No tasks found. Add a new task or change the filter.</p>
          </div>
        )}
        
        <div className="tasks-info">
          <span>{activeTasksCount} tasks left</span>
          {completedTasksCount > 0 && (
            <button 
              className="delete-btn"
              onClick={clearCompleted}
            >
              Clear completed
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default App