import React, { useEffect, useState } from "react";
import Navbar from "./AdminNavbar";
import "../../css/project.css";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedModuleId, setSelectedModuleId] = useState(null);
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [modules, setModules] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [developers, setDevelopers] = useState([]);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editProjectData, setEditProjectData] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    fetchProjects();
    fetchDevelopers();

  }, []);

  const fetchProjects = async () => {
    try {
      const res = await fetch("http://localhost:8000/getAllProjects/");
      const data = await res.json();
      console.log('Fetched Projects:', data);  // Log the entire project object to inspect the structure
      setProjects(data);
    } catch (err) {
      console.error("Error fetching projects:", err);
    }
  };
  
  

  const fetchModules = async (projectId) => {
    console.log("Fetching modules for project ID:", projectId); // Add logging here
    try {
        const response = await axios.get(`http://localhost:8000/getProjectModule/${projectId}`);
        console.log("Fetched modules:", response.data);
        // Process modules here
    } catch (error) {
        console.error("Error fetching modules:", error); // Enhanced error logging
        alert("Error fetching modules for the project");
    }
};



  const fetchTasks = async () => {
    try {
      const res = await fetch(`http://localhost:8000/getTask`);
      const data = await res.json();
      setTasks(Array.isArray(data) ? data : []); // Always ensure it's an array
    } catch (err) {
      console.error("Error fetching tasks:", err);
    }
  };
  

  const fetchDevelopers = async () => {
    try {
      const response = await axios.get("http://localhost:8000/getAllUser");
      const devs = response.data.filter(user => user.role === "Developer");
      setDevelopers(devs);
    } catch (error) {
      console.error("Error fetching developers:", error);
    }
  };

  // const handleProjectClick = async (project) => {
  //   // Ensure assignedDevelopers is always an array of strings
  //   const formattedProject = {
  //     ...project,
  //     assignedDevelopers: (project.assignedDevelopers || []).map(dev => 
  //       typeof dev === 'object' && dev !== null && dev.hasOwnProperty('$oid') 
  //         ? dev['$oid']  // Extract string ID from ObjectId
  //         : dev.toString()  // Convert string IDs
  //     ),
  //   };
  //   setSelectedProject(formattedProject);
  //   setSelectedModuleId(null);
  //   setSelectedTaskId(null);
  //   await fetchModules(project._id);
  //   await fetchTasks();
  // };

  const handleProjectClick = async (project) => {
    console.log('Selected project:', project);
    const projectId = project._id;  // Use _id instead of projectId
    console.log('Project ID:', projectId);
  
    if (!projectId) {
      console.error("Error: projectId is missing!");
      return;
    }
  
    const formattedProject = {
      ...project,
      assignedDevelopers: (project.assignedDevelopers || []).map(dev =>
        typeof dev === 'object' && dev !== null && dev.hasOwnProperty('$oid') 
          ? dev['$oid'] 
          : dev.toString()
      ),
    };
  
    setSelectedProject(formattedProject);
    setSelectedModuleId(null);
    setSelectedTaskId(null);
    await fetchModules(projectId);  // Pass _id to fetchModules
    await fetchTasks();
  };
  
  

  
  const filteredProjects = projects.filter((project) =>
    project.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDateTime = (dateStr) => {
    if (!dateStr) return "Unknown";
    const options = {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    };
    return new Date(dateStr).toLocaleString("en-US", options);
  };

  const handleAddDeveloper = (devId) => {
    const updatedDevs = editProjectData.developers ? [...editProjectData.developers] : [];
    if (!updatedDevs.includes(devId)) {
      updatedDevs.push(devId);
      setEditProjectData({ ...editProjectData, developers: updatedDevs });
    }
  };

  const handleRemoveDeveloper = (devId) => {
    const updatedDevs = (editProjectData.developers || []).filter(id => id !== devId);
    setEditProjectData({ ...editProjectData, developers: updatedDevs });
  };

  return (
    <div>
      <Navbar role="Admin" />
      <div className="project-page-container">
        <h1 className="page-title">Projects</h1>
        <p className="page-subtitle">Manage all ongoing and completed projects</p>

        <div className="project-actions">
          <input
            type="text"
            placeholder="Search projects..."
            className="search-box"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button
            className="new-project-btn"
            onClick={() => navigate("/admin/addProject")}
          >
            + Add Project
          </button>
        </div>

        <div className="project-list">
          {filteredProjects.map((project) => (
            <div
              className="project-card"
              key={project._id}
              onClick={() => handleProjectClick(project)}
            >
              <h3>{project.title}</h3>
              <p><strong>Description:</strong> {project.description || "No description provided"}</p>
              <p><strong>Technology:</strong> {project.technology || "Not specified"}</p>
              <p><strong>Developers:</strong> {
                  project.assignedDevelopers && project.assignedDevelopers.length > 0
                    ? project.assignedDevelopers.map(dev => {
                        const developer = developers.find(d => d._id === (dev.userId || dev));  // Ensure it matches developer IDs correctly
                        return developer ? developer.username : "Unknown Developer";
                      }).join(", ")
                    : "No developers assigned"
                }</p>

            </div>
          ))}
        </div>
      </div>

      {selectedProject && (
        <div
          className="popup-overlay"
          onClick={() => {
            setSelectedProject(null);
            setSelectedModuleId(null);
            setSelectedTaskId(null);
            setIsEditMode(false);
          }}
        >
          <div className="popup-content" onClick={(e) => e.stopPropagation()}>
            <button
              className="close-btn"
              onClick={() => {
                setSelectedProject(null);
                setSelectedModuleId(null);
                setSelectedTaskId(null);
                setIsEditMode(false);
              }}
            >
              ×
            </button>

            {!isEditMode ? (
              <>
                <h2>{selectedProject.title}</h2>
                <button className="edit-btn" onClick={async () => {
                  setIsEditMode(true);
                  setEditProjectData({
                    ...selectedProject,
                    developers: selectedProject.assignedDevelopers?.map(dev => dev.userId || dev) || [],
                  });
                  // await fetchDevelopers();
                }}>
                  ✎ Edit
                </button>
              </>
            ) : (
              <div className="edit-form">
                <label>Title:</label>
                <input
                  type="text"
                  value={editProjectData.title}
                  onChange={(e) => setEditProjectData({ ...editProjectData, title: e.target.value })}
                />
                <label>Description:</label>
                <textarea
                  value={editProjectData.description}
                  onChange={(e) => setEditProjectData({ ...editProjectData, description: e.target.value })}
                />
                <label>Technology:</label>
                <input
                  type="text"
                  value={editProjectData.technology}
                  onChange={(e) => setEditProjectData({ ...editProjectData, technology: e.target.value })}
                />
                <label>Estimated Hours:</label>
                <input
                  type="number"
                  value={editProjectData.estimatedHours}
                  onChange={(e) => setEditProjectData({ ...editProjectData, estimatedHours: parseInt(e.target.value) })}
                />
                <label>Start Date:</label>
                <input
                  type="datetime-local"
                  value={new Date(editProjectData.startDate).toISOString().slice(0, 16)}
                  onChange={(e) => setEditProjectData({ ...editProjectData, startDate: new Date(e.target.value).toISOString() })}
                />
                <label>Completion Date:</label>
                <input
                  type="datetime-local"
                  value={new Date(editProjectData.completionDate).toISOString().slice(0, 16)}
                  onChange={(e) => setEditProjectData({ ...editProjectData, completionDate: new Date(e.target.value).toISOString() })}
                />

                {/* Developer assignment UI */}
                <div style={{ marginTop: "20px" }}>
                  <h3>Assigned Developers</h3>
                  {developers.filter(dev => (editProjectData.developers || []).includes(dev._id)).length > 0 ? (
                    developers.filter(dev => (editProjectData.developers || []).includes(dev._id)).map(dev => (
                      <div key={dev._id} style={{ display: "flex", alignItems: "center", marginBottom: "10px" }}>
                        <span style={{ flex: 1 }}>{dev.username}</span>
                        <button onClick={() => handleRemoveDeveloper(dev._id)} style={{ background: "red", color: "white", border: "none", padding: "5px 10px", borderRadius: "5px" }}>
                          Remove
                        </button>
                      </div>
                    ))
                  ) : (
                    <p>No developers assigned.</p>
                  )}

                  <h3 style={{ marginTop: "20px" }}>Non-Assigned Developers</h3>
                  {developers.filter(dev => !(editProjectData.developers || []).includes(dev._id)).length > 0 ? (
                    developers.filter(dev => !(editProjectData.developers || []).includes(dev._id)).map(dev => (
                      <div key={dev._id} style={{ display: "flex", alignItems: "center", marginBottom: "10px" }}>
                        <span style={{ flex: 1 }}>{dev.username}</span>
                        <button onClick={() => handleAddDeveloper(dev._id)} style={{ background: "green", color: "white", border: "none", padding: "5px 10px", borderRadius: "5px" }}>
                          Add
                        </button>
                      </div>
                    ))
                  ) : (
                    <p>No unassigned developers.</p>
                  )}
                </div>

                <div className="edit-actions" style={{ marginTop: "20px" }}>
                <button onClick={async () => {
                    try {
                      const payload = {
                        ...editProjectData,
                        assignedDevelopers: (editProjectData.developers || []).map(dev => 
                          typeof dev === 'object' && dev !== null && dev.hasOwnProperty('$oid') 
                            ? dev['$oid'] 
                            : dev.toString()
                        ),
                      };
                      delete payload.developers;

                      const res = await fetch(`http://localhost:8000/partialUpdateProject/${selectedProject._id}`, {
                        method: "PATCH",
                        headers: {
                          "Content-Type": "application/json",
                        },
                        body: JSON.stringify(payload),
                      });

                      if (res.ok) {
                        alert("Project updated successfully!");
                        setSelectedProject(payload);
                        await fetchProjects();
                        setIsEditMode(false);
                      } else {
                        const errorData = await res.json();
                        console.error("Error from backend:", errorData);
                        alert("Failed to update project. Check console for details.");
                      }
                    } catch (err) {
                      console.error("Update error:", err);
                    }
                  }}>
                    ✅ Save
                  </button>

                  <button onClick={() => setIsEditMode(false)}>❌ Cancel</button>
                </div>
              </div>
            )}

            <p><strong>Start Date:</strong> {formatDateTime(selectedProject.startDate)}</p>
            <p><strong>Completion Date:</strong> {formatDateTime(selectedProject.completionDate)}</p>

            <h3>Modules</h3>
            {modules.length > 0 ? (
              modules.map((module) => (
                <div key={module._id} className="module-card_Project">
                  <div
                    className="module-header"
                    onClick={() =>
                      setSelectedModuleId(
                        selectedModuleId === module._id ? null : module._id
                      )
                    }
                  >
                    <h4>{module.moduleName}</h4>
                  </div>

                  {selectedModuleId === module._id && (
                    <div className="module-details">
                      <p><strong>Description:</strong> {module.description}</p>
                      <h5>Tasks</h5>
                      {tasks.filter((task) => task.moduleId === module._id).length > 0 ? (
                        tasks
                          .filter((task) => task.moduleId === module._id)
                          .map((task) => (
                            <div
                              className={`task-card_project ${
                                task.status_id?.statusName === "pending"
                                  ? "task-pending"
                                  : task.status_id?.statusName === "running"
                                  ? "task-inprogress"
                                  : task.status_id?.statusName === "completed"
                                  ? "task-completed"
                                  : "task-unknown"
                              }`}
                              key={task._id}
                              onClick={() =>
                                setSelectedTaskId(
                                  selectedTaskId === task._id ? null : task._id
                                )
                              }
                            >
                              <p><strong>Title:</strong> {task.title}</p>
                              <p><strong>Status:</strong> {task.status_id?.statusName || "Unknown"}</p>

                              {selectedTaskId === task._id && (
                                <div className="task-details">
                                  <h6>Task Details</h6>
                                  <p><strong>Description:</strong> {task.description}</p>
                                  <p><strong>Total Time:</strong> {task.totalMinutes} minutes</p>
                                  <p><strong>Priority:</strong> {task.priority}</p>
                                  {task.dev_id && task.dev_id.length > 0 ? (
                                    <ul>
                                      {task.dev_id.map((dev) => (
                                        <li key={dev._id}>{dev.username}</li>
                                      ))}
                                    </ul>
                                  ) : (
                                    <p><strong>Developers:</strong> N/A</p>
                                  )}
                                </div>
                              )}
                            </div>
                          ))
                      ) : (
                        <p>No tasks available.</p>
                      )}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <p>No modules available.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Projects;
