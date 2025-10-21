import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import Navbar from "./AdminNavbar";
import "../../css/tasks.css";

const TaskPage = () => {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState("");
  const [selectedTask, setSelectedTask] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editTaskData, setEditTaskData] = useState({});

  useEffect(() => {
    fetchTasks();
    fetchProjects();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await axios.get("http://localhost:8000/getTask");
      if (response?.data) {
        setTasks(response.data);
      } else {
        console.warn("No task data received.");
      }
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
  };

  const fetchProjects = async () => {
    try {
      const response = await axios.get("http://localhost:8000/getAllProjects");
      if (response?.data) {
        setProjects(response.data);
      } else {
        console.warn("No project data received.");
      }
    } catch (error) {
      console.error("Error fetching projects:", error);
    }
  };

  const handleSave = async () => {
    if (!editTaskData || !selectedTask) {
      alert("No task data available to save.");
      return;
    }

    try {
      const res = await fetch(
        `http://localhost:8000/updateTask/${selectedTask._id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(editTaskData),
        }
      );

      if (res.ok) {
        alert("Task updated successfully!");
        fetchTasks();
        setSelectedTask(null);
      } else {
        alert("Failed to update task.");
      }
    } catch (err) {
      console.error("Error updating task:", err);
    }
  };

  const handleTaskClick = (task) => {
    setSelectedTask(task);
    setEditTaskData(task || {});
    setIsEditMode(false);
  };

  return (
    <div>
      <Navbar />
      <div className="module-page-container">
        <h1 className="page-title">Tasks</h1>

        {/* Header - Filter & Add */}
        <div className="module-actions">
          <select
            onChange={(e) => setSelectedProject(e.target.value)}
            value={selectedProject}
            className="search-box"
          >
            <option value="">All Projects</option>
            {projects && projects.length > 0 ? (
              projects.map((project) => (
                <option key={project._id} value={project._id}>
                  {project.title}
                </option>
              ))
            ) : (
              <option value="">No Projects Available</option>
            )}
          </select>

          <Link to="/admin/addTask">
            <button className="new-module-btn">+ New Task</button>
          </Link>
        </div>

        {/* Task Grid */}
        <div className="module-list">
          {tasks?.length > 0 ? (
            tasks
              .filter((task) =>
                !selectedProject || task.project_id?._id === selectedProject
              )
              .map((task) => (
                <div
                  key={task._id}
                  className={`task-card priority-${task.priority?.toLowerCase()}`}
                  onClick={() => handleTaskClick(task)}
                >
                  <h2>{task.title || "No Title"}</h2>
                  <p>{task.description || "No Description"}</p>
                  <p>
                    <strong>Priority:</strong> {task.priority || "N/A"}
                  </p>
                  <p>
                    <strong>Time:</strong> {task.totalMinutes || 0} min
                  </p>
                  <p>
                    <strong>Status:</strong> {task.status_id?.statusName || "To Do"}
                  </p>
                  <p>
                    <strong>Project:</strong> {task.project_id?.title || "N/A"}
                  </p>
                  <p>
                    <strong>Module:</strong> {task.module_id?.moduleName || "N/A"}
                  </p>
                  <p>
                    <strong>Developers:</strong>
                  </p>
                  <div>
                    {task.dev_id && task.dev_id.length > 0 ? (
                      task.dev_id.map((dev) => <li key={dev._id}>{dev.username}</li>)
                    ) : (
                      <li>N/A</li>
                    )}
                  </div>
                </div>
              ))
          ) : (
            <p>No tasks available.</p>
          )}
        </div>
      </div>

      {/* Popup */}
      {selectedTask && (
        <div className="popup-overlay" onClick={() => setSelectedTask(null)}>
          <div className="popup-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setSelectedTask(null)}>
              ×
            </button>

            {!isEditMode ? (
              <>
                <h2>{selectedTask.title || "No Title"}</h2>
                <button
                  className="edit-btn"
                  onClick={() => {
                    setIsEditMode(true);
                    setEditTaskData(selectedTask);
                  }}
                >
                  ✎ Edit
                </button>
                <p>
                  <strong>Description:</strong> {selectedTask.description || "No Description"}
                </p>
                <p>
                  <strong>Priority:</strong> {selectedTask.priority || "N/A"}
                </p>
                <p>
                  <strong>Total Minutes:</strong> {selectedTask.totalMinutes || 0}
                </p>
                <p>
                  <strong>Status:</strong> {selectedTask.status_id?.statusName || "N/A"}
                </p>
                <p>
                  <strong>Project:</strong> {selectedTask.project_id?.title || "N/A"}
                </p>
                <p>
                  <strong>Module:</strong> {selectedTask.module_id?.moduleName || "N/A"}
                </p>
                <p>
                  <strong>Developers:</strong>
                </p>
                {selectedTask.dev_id?.length > 0 ? (
                  selectedTask.dev_id.map((dev) => <li key={dev._id}>{dev.username}</li>)
                ) : (
                  <li>N/A</li>
                )}
              </>
            ) : (
              <div className="edit-form">
                <label>Title:</label>
                <input
                  type="text"
                  value={editTaskData.title || ""}
                  onChange={(e) =>
                    setEditTaskData({ ...editTaskData, title: e.target.value })
                  }
                />

                <label>Description:</label>
                <textarea
                  value={editTaskData.description || ""}
                  onChange={(e) =>
                    setEditTaskData({
                      ...editTaskData,
                      description: e.target.value,
                    })
                  }
                />

                <label>Total Minutes:</label>
                <input
                  type="number"
                  value={editTaskData.totalMinutes || 0}
                  onChange={(e) =>
                    setEditTaskData({
                      ...editTaskData,
                      totalMinutes: parseInt(e.target.value) || 0,
                    })
                  }
                />

                <label>Priority:</label>
                <select
                  value={editTaskData.priority || "Medium"}
                  onChange={(e) =>
                    setEditTaskData({ ...editTaskData, priority: e.target.value })
                  }
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>

                <div className="edit-actions">
                  <button onClick={handleSave}>✅ Save</button>
                  <button onClick={() => setIsEditMode(false)}>❌ Cancel</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskPage;
