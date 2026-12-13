import { useState, useEffect } from "react";
import "./App.css";

const API = "http://localhost:5000/api";

function App() {
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user") || "null")
  );

  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  // Admin states
  const [projectId, setProjectId] = useState("");
  const [reviewerId, setReviewerId] = useState("");
  const [assignments, setAssignments] = useState([]);
  const [adminStats, setAdminStats] = useState({});
  const [adminUsers, setAdminUsers] = useState([]);
  const [adminProjects, setAdminProjects] = useState([]);
  const [adminAssignments, setAdminAssignments] = useState([]);

  // Reviewer states
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [selectedProjectTitle, setSelectedProjectTitle] = useState("");
  const [codeQuality, setCodeQuality] = useState(3);
  const [innovation, setInnovation] = useState(3);
  const [presentation, setPresentation] = useState(3);
  const [feedback, setFeedback] = useState("");

  // Student states
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [technologies, setTechnologies] = useState("");
  const [githubLink, setGithubLink] = useState("");
  const [demoLink, setDemoLink] = useState("");
  const [myProjects, setMyProjects] = useState([]);
  const [projectReviews, setProjectReviews] = useState({});
  const [allProjects, setAllProjects] = useState([]);
  const [search, setSearch] = useState("");

  // Project editing states
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editTechnologies, setEditTechnologies] = useState("");
  const [editGithubLink, setEditGithubLink] = useState("");
  const [editDemoLink, setEditDemoLink] = useState("");

  const token = localStorage.getItem("token");

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  // LOGIN AND REGISTRATION
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const endpoint = isLogin ? "login" : "register";
      const body = isLogin
        ? { email, password }
        : { name, email, password };

      const response = await fetch(`${API}/auth/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Something went wrong");
        return;
      }

      if (isLogin) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        setUser(data.user);
        setMessage("");
      } else {
        setMessage("Registration successful! Please log in.");
        setIsLogin(true);
      }
    } catch {
      setMessage("Cannot connect to server. Check backend.");
    }
  };

  // LOGOUT
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setMessage("");
    setMyProjects([]);
    setProjectReviews({});
    setAllProjects([]);
    setAssignments([]);
    setAdminStats({});
    setAdminUsers([]);
    setAdminProjects([]);
    setAdminAssignments([]);
    setEditingProjectId(null);
  };

  // LOAD REVIEWER ASSIGNMENTS
  const loadAssignments = async () => {
    try {
      const response = await fetch(`${API}/assignments/my-assignments`, {
        headers,
      });
      const data = await response.json();

      if (response.ok) {
        setAssignments(Array.isArray(data) ? data : data.assignments || []);
      } else {
        setMessage(data.message || "Unable to load assignments");
      }
    } catch {
      setMessage("Unable to connect to backend");
    }
  };

  // ADMIN: ASSIGN REVIEWER
  const handleAssignment = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const response = await fetch(`${API}/assignments`, {
        method: "POST",
        headers,
        body: JSON.stringify({ projectId, reviewerId }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Assignment failed");
        return;
      }

      setMessage("Reviewer assigned successfully!");
      setProjectId("");
      setReviewerId("");
      await loadAdminDashboard();
    } catch {
      setMessage("Unable to connect to backend");
    }
  };

  // ADMIN: LOAD DASHBOARD DATA
  const loadAdminDashboard = async () => {
    try {
      const [statsRes, usersRes, projectsRes, assignmentsRes] =
        await Promise.all([
          fetch(`${API}/admin/stats`, { headers }),
          fetch(`${API}/admin/users`, { headers }),
          fetch(`${API}/admin/projects`, { headers }),
          fetch(`${API}/admin/assignments`, { headers }),
        ]);

      const [statsData, usersData, projectsData, assignmentsData] =
        await Promise.all([
          statsRes.json(),
          usersRes.json(),
          projectsRes.json(),
          assignmentsRes.json(),
        ]);

      if (
        !statsRes.ok ||
        !usersRes.ok ||
        !projectsRes.ok ||
        !assignmentsRes.ok
      ) {
        const failedData = [statsData, usersData, projectsData, assignmentsData]
          .find((item) => item?.message);
        setMessage(failedData?.message || "Unable to load admin dashboard data.");
        return;
      }

      setAdminStats(statsData.stats || {});
      setAdminUsers(usersData.users || []);
      setAdminProjects(projectsData.projects || []);
      setAdminAssignments(assignmentsData.assignments || []);
    } catch {
      setMessage("Unable to connect to admin dashboard.");
    }
  };

  // REVIEWER: SUBMIT REVIEW
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const response = await fetch(`${API}/reviews`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          projectId: selectedProjectId,
          codeQuality: Number(codeQuality),
          innovation: Number(innovation),
          presentation: Number(presentation),
          feedback,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Review submission failed");
        return;
      }

      setMessage(data.message || "Review submitted successfully!");
      setSelectedProjectId("");
      setSelectedProjectTitle("");
      setCodeQuality(3);
      setInnovation(3);
      setPresentation(3);
      setFeedback("");
      await loadAssignments();
    } catch {
      setMessage("Unable to connect to backend");
    }
  };

  // STUDENT: LOAD MY PROJECTS AND REVIEWS
  const loadMyProjects = async () => {
    try {
      const response = await fetch(`${API}/projects/my-projects`, { headers });
      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Unable to load your projects");
        return;
      }

      const projects = Array.isArray(data) ? data : data.projects || [];
      setMyProjects(projects);

      const reviewResults = await Promise.all(
        projects.map(async (project) => {
          try {
            const reviewResponse = await fetch(`${API}/reviews/${project._id}`, {
              headers,
            });
            const reviewData = await reviewResponse.json();

            if (!reviewResponse.ok) return [project._id, []];
            return [project._id, reviewData.reviews || []];
          } catch {
            return [project._id, []];
          }
        })
      );

      setProjectReviews(Object.fromEntries(reviewResults));
    } catch {
      setMessage("Unable to load your projects");
    }
  };

  // STUDENT: LOAD ALL PROJECTS
  const loadAllProjects = async (query = "") => {
    try {
      const response = await fetch(
        `${API}/projects?search=${encodeURIComponent(query)}`
      );
      const data = await response.json();

      if (response.ok) {
        setAllProjects(Array.isArray(data) ? data : data.projects || []);
      } else {
        setMessage(data.message || "Unable to load projects");
      }
    } catch {
      setMessage("Unable to load projects");
    }
  };

  // STUDENT: SUBMIT NEW PROJECT
 
// STUDENT: SUBMIT NEW PROJECT
const handleProjectSubmit = async (e) => {
  e.preventDefault();
  console.log("SUBMIT HANDLER EXECUTED");
  
  setMessage("Submitting project...");

  try {
    const response = await fetch(`${API}/projects`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        title: title.trim(),
        description: description.trim(),
        technologies: technologies
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        githubLink,
        demoLink,
      }),
    });

    const data = await response.json();

    console.log("PROJECT SUBMISSION STATUS:", response.status);
    console.log("PROJECT SUBMISSION RESPONSE:", data);

    if (!response.ok) {
      setMessage(data.message || "Project submission failed");
      return;
    }

    setMessage(data.message || "Project submitted successfully!");

    setTitle("");
    setDescription("");
    setTechnologies("");
    setGithubLink("");
    setDemoLink("");

    await loadMyProjects();
    await loadAllProjects(search);

  } catch (error) {
    console.error("PROJECT SUBMISSION ERROR:", error);
    setMessage("Submission error: " + error.message);
  }
};


  // OPEN PROJECT EDIT FORM
  const handleEditClick = (project) => {
    setEditingProjectId(project._id);
    setEditTitle(project.title || "");
    setEditDescription(project.description || "");
    setEditTechnologies(project.technologies?.join(", ") || "");
    setEditGithubLink(project.githubLink || "");
    setEditDemoLink(project.demoLink || "");
    setMessage("");
  };

  // CANCEL PROJECT EDIT
  const cancelEdit = () => {
    setEditingProjectId(null);
    setEditTitle("");
    setEditDescription("");
    setEditTechnologies("");
    setEditGithubLink("");
    setEditDemoLink("");
  };

  // STUDENT: UPDATE / RESUBMIT PROJECT
  const handleProjectUpdate = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const response = await fetch(`${API}/projects/${editingProjectId}`, {
        method: "PUT",
        headers,
        body: JSON.stringify({
          title: editTitle,
          description: editDescription,
          technologies: editTechnologies
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean),
          githubLink: editGithubLink,
          demoLink: editDemoLink,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Project update failed");
        return;
      }

      setMessage("Project updated / resubmitted successfully!");
      cancelEdit();
      await loadMyProjects();
      await loadAllProjects(search);
    } catch {
      setMessage("Unable to connect to backend");
    }
  };

  // LOAD DATA ACCORDING TO USER ROLE
  useEffect(() => {
    if (user?.role === "admin") loadAdminDashboard();
    if (user?.role === "reviewer") loadAssignments();
    if (user?.role === "student") {
      loadMyProjects();
      loadAllProjects();
    }
  }, [user]);

  // LOGIN / REGISTER PAGE
  if (!user) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <h1>Student Project Portal</h1>
          <p>Showcase your projects. Share your ideas. Get feedback.</p>
          <h2>{isLogin ? "Login" : "Create Account"}</h2>

          <form onSubmit={handleSubmit}>
            {!isLogin && (
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            )}
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button type="submit">{isLogin ? "Login" : "Register"}</button>
          </form>

          {message && <p className="message">{message}</p>}

          <p>
            {isLogin ? "Don't have an account?" : "Already registered?"}
            <button
              className="switch-button"
              onClick={() => {
                setIsLogin(!isLogin);
                setMessage("");
              }}
            >
              {isLogin ? " Register" : " Login"}
            </button>
          </p>
        </div>
      </div>
    );
  }

  // MAIN DASHBOARD
  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Student Project Portal</h1>
          <p>Welcome, {user.name}</p>
        </div>
        <button onClick={logout}>Logout</button>
      </header>

      <main className="dashboard-content">
        <h2>{user.role} Dashboard</h2>
        <p>Manage your activities on the Student Project Portal.</p>
        {message && <p className="message">{message}</p>}

        {/* ADMIN DASHBOARD */}
        {user.role === "admin" && (
          <>
            <section className="dashboard-card">
              <h3>Admin Dashboard Overview</h3>
              <button onClick={loadAdminDashboard}>Refresh Dashboard</button>

              <div className="admin-stats">
                {[
                  ["Total Users", adminStats.totalUsers],
                  ["Students", adminStats.totalStudents],
                  ["Reviewers", adminStats.totalReviewers],
                  ["Admins", adminStats.totalAdmins],
                  ["Projects", adminStats.totalProjects],
                  ["Assignments", adminStats.totalAssignments],
                ].map(([label, value]) => (
                  <div className="assignment-item admin-stat" key={label}>
                    <h4>{label}</h4>
                    <h2>{value ?? 0}</h2>
                  </div>
                ))}
              </div>
            </section>

            <section className="dashboard-card">
              <h3>Assign Project to Reviewer</h3>
              <p>Enter the project ID and reviewer ID.</p>
              <form onSubmit={handleAssignment}>
                <input
                  type="text"
                  placeholder="Project ID"
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  required
                />
                <input
                  type="text"
                  placeholder="Reviewer ID"
                  value={reviewerId}
                  onChange={(e) => setReviewerId(e.target.value)}
                  required
                />
                <button type="submit">Assign Reviewer</button>
              </form>
            </section>

            <section className="dashboard-card">
              <h3>Registered Users ({adminUsers.length})</h3>
              {adminUsers.length === 0 ? (
                <p>No users found.</p>
              ) : (
                adminUsers.map((item) => (
                  <div className="assignment-item" key={item._id}>
                    <p><strong>Name:</strong> {item.name}</p>
                    <p><strong>Email:</strong> {item.email}</p>
                    <p><strong>Role:</strong> {item.role}</p>
                  </div>
                ))
              )}
            </section>

            <section className="dashboard-card">
              <h3>All Submitted Projects ({adminProjects.length})</h3>
              {adminProjects.length === 0 ? (
                <p>No projects found.</p>
              ) : (
                adminProjects.map((project) => (
                  <div className="assignment-item" key={project._id}>
                    <h4>{project.title}</h4>
                    <p>{project.description}</p>
                    <p>
                      <strong>Owner:</strong> {project.owner?.name || "Unknown"}
                    </p>
                    <p>
                      <strong>Email:</strong> {project.owner?.email || "Unavailable"}
                    </p>
                    <p>
                      <strong>Technologies:</strong>{" "}
                      {project.technologies?.join(", ") || "Not specified"}
                    </p>
                  </div>
                ))
              )}
            </section>

            <section className="dashboard-card">
              <h3>Reviewer Assignments ({adminAssignments.length})</h3>
              {adminAssignments.length === 0 ? (
                <p>No assignments found.</p>
              ) : (
                adminAssignments.map((item) => (
                  <div className="assignment-item" key={item._id}>
                    <p>
                      <strong>Project:</strong>{" "}
                      {item.project?.title || "Project unavailable"}
                    </p>
                    <p>
                      <strong>Reviewer:</strong>{" "}
                      {item.reviewer?.name || "Reviewer unavailable"}
                    </p>
                    <p>
                      <strong>Reviewer Email:</strong>{" "}
                      {item.reviewer?.email || "Unavailable"}
                    </p>
                    <p>
                      <strong>Assigned By:</strong>{" "}
                      {item.assignedBy?.name || "Unknown"}
                    </p>
                  </div>
                ))
              )}
            </section>
          </>
        )}

        {/* STUDENT DASHBOARD */}
        {user.role === "student" && (
          <>
            <section className="dashboard-card">
              <h3>Submit a New Project</h3>
              <form onSubmit={handleProjectSubmit}>
                <input
                  type="text"
                  placeholder="Project Title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
                <textarea
                  placeholder="Project Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
                <input
                  type="text"
                  placeholder="Technologies (React, Node.js, MongoDB)"
                  value={technologies}
                  onChange={(e) => setTechnologies(e.target.value)}
                />
                <input
                  type="url"
                  placeholder="GitHub Repository Link"
                  value={githubLink}
                  onChange={(e) => setGithubLink(e.target.value)}
                />
                <input
                  type="url"
                  placeholder="Live Demo Link"
                  value={demoLink}
                  onChange={(e) => setDemoLink(e.target.value)}
                />
                <button type="submit">Submit Project</button>
              </form>
            </section>

            {/* EDIT / RESUBMIT FORM */}
            {editingProjectId && (
              <section className="dashboard-card">
                <h3>Edit / Resubmit Project</h3>
                <form onSubmit={handleProjectUpdate}>
                  <input
                    type="text"
                    placeholder="Project Title"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    required
                  />
                  <textarea
                    placeholder="Project Description"
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    required
                  />
                  <input
                    type="text"
                    placeholder="Technologies (React, Node.js, MongoDB)"
                    value={editTechnologies}
                    onChange={(e) => setEditTechnologies(e.target.value)}
                  />
                  <input
                    type="url"
                    placeholder="GitHub Repository Link"
                    value={editGithubLink}
                    onChange={(e) => setEditGithubLink(e.target.value)}
                  />
                  <input
                    type="url"
                    placeholder="Live Demo Link"
                    value={editDemoLink}
                    onChange={(e) => setEditDemoLink(e.target.value)}
                  />
                  <button type="submit">Save Changes / Resubmit</button>
                  <button type="button" onClick={cancelEdit}>Cancel</button>
                </form>
              </section>
            )}

            {/* MY PROJECTS */}
            <section className="dashboard-card">
              <h3>My Projects ({myProjects.length})</h3>
              {myProjects.length === 0 ? (
                <p>No projects submitted yet.</p>
              ) : (
                myProjects.map((project) => (
                  <div className="assignment-item" key={project._id}>
                    <h4>{project.title}</h4>
                    <p>{project.description}</p>
                    <p>
                      <strong>Technologies:</strong>{" "}
                      {project.technologies?.join(", ") || "Not specified"}
                    </p>

                    {project.githubLink && (
                      <p>
                        <a href={project.githubLink} target="_blank" rel="noreferrer">
                          GitHub Repository
                        </a>
                      </p>
                    )}
                    {project.demoLink && (
                      <p>
                        <a href={project.demoLink} target="_blank" rel="noreferrer">
                          Live Demo
                        </a>
                      </p>
                    )}

                    <button type="button" onClick={() => handleEditClick(project)}>
                      Edit Project
                    </button>

                    <div className="project-reviews">
                      <h4>Review & Ratings</h4>
                      {projectReviews[project._id]?.length > 0 ? (
                        projectReviews[project._id].map((review) => (
                          <div key={review._id} className="review-item">
                            <p>
                              <strong>Reviewer:</strong>{" "}
                              {review.reviewer?.name || "Reviewer"}
                            </p>
                            <p>
                              <strong>Code Quality:</strong>{" "}
                              {review.ratings?.codeQuality}/5
                            </p>
                            <p>
                              <strong>Innovation:</strong>{" "}
                              {review.ratings?.innovation}/5
                            </p>
                            <p>
                              <strong>Presentation:</strong>{" "}
                              {review.ratings?.presentation}/5
                            </p>
                            <p>
                              <strong>Feedback:</strong> {review.feedback}
                            </p>
                          </div>
                        ))
                      ) : (
                        <p>No reviews received yet.</p>
                      )}
                    </div>
                  </div>
                ))
              )}
              <button onClick={loadMyProjects}>
                Refresh My Projects & Reviews
              </button>
            </section>

            {/* PROJECT SHOWCASE */}
            <section className="dashboard-card">
              <h3>Project Showcase</h3>
              <input
                type="text"
                placeholder="Search projects..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  loadAllProjects(e.target.value);
                }}
              />

              {allProjects.length === 0 ? (
                <p>No projects found.</p>
              ) : (
                allProjects.map((project) => (
                  <div className="assignment-item" key={project._id}>
                    <h4>{project.title}</h4>
                    <p>{project.description}</p>
                    <p>
                      <strong>By:</strong> {project.owner?.name || "Student"}
                    </p>
                    <p>
                      <strong>Technologies:</strong>{" "}
                      {project.technologies?.join(", ") || "Not specified"}
                    </p>
                    {project.githubLink && (
                      <a href={project.githubLink} target="_blank" rel="noreferrer">
                        GitHub Repository
                      </a>
                    )}
                    {project.demoLink && (
                      <p>
                        <a href={project.demoLink} target="_blank" rel="noreferrer">
                          Live Demo
                        </a>
                      </p>
                    )}
                  </div>
                ))
              )}
            </section>
          </>
        )}

        {/* REVIEWER DASHBOARD */}
        {user.role === "reviewer" && (
          <section className="dashboard-card">
            <h3>My Assigned Projects</h3>
            <button onClick={loadAssignments}>Refresh Assignments</button>

            {assignments.length === 0 ? (
              <p>No assignments found.</p>
            ) : (
              assignments.map((item, index) => {
                const project = item.project;
                const currentProjectId = project?._id || project;

                return (
                  <div className="assignment-item" key={item._id || index}>
                    <h4>{project?.title || "Assigned Project"}</h4>
                    <p><strong>Assignment ID:</strong> {item._id}</p>
                    {project?._id && (
                      <button
                        onClick={() => {
                          setSelectedProjectId(currentProjectId);
                          setSelectedProjectTitle(project.title);
                          setMessage("");
                        }}
                      >
                        Review This Project
                      </button>
                    )}
                  </div>
                );
              })
            )}

            {selectedProjectId && (
              <div className="review-form">
                <h3>Submit Project Review</h3>
                <h4>{selectedProjectTitle}</h4>
                <form onSubmit={handleReviewSubmit}>
                  <label>Code Quality (1–5)</label>
                  <select
                    value={codeQuality}
                    onChange={(e) => setCodeQuality(e.target.value)}
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>

                  <label>Innovation (1–5)</label>
                  <select
                    value={innovation}
                    onChange={(e) => setInnovation(e.target.value)}
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>

                  <label>Presentation (1–5)</label>
                  <select
                    value={presentation}
                    onChange={(e) => setPresentation(e.target.value)}
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>

                  <label>Written Feedback</label>
                  <textarea
                    placeholder="Enter project feedback and suggestions..."
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    required
                  />

                  <button type="submit">Submit Review</button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProjectId("");
                      setSelectedProjectTitle("");
                    }}
                  >
                    Cancel
                  </button>
                </form>
              </div>
            )}
          </section>
        )}

        {!["admin", "student", "reviewer"].includes(user.role) && (
          <p>Unknown account role. Please contact the administrator.</p>
        )}
      </main>
    </div>
  );
}

export default App;
