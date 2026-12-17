import { useState, useEffect } from "react";
import "./App.css";

// Get today's date in local timezone
const getToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// Calculate consecutive completed days
const calculateStreak = (completedDates) => {
  const completed = new Set(completedDates);
  const date = new Date();
  let streak = 0;

  // If today is not completed, check from yesterday
  if (!completed.has(getToday())) {
    date.setDate(date.getDate() - 1);
  }

  while (true) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const dateString = `${year}-${month}-${day}`;

    if (!completed.has(dateString)) break;

    streak++;
    date.setDate(date.getDate() - 1);
  }

  return streak;
};

function App() {
  const todayString = getToday();

  // Load study tasks
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem("studyTasks");
    return saved ? JSON.parse(saved) : [];
  });

  // Load habits
  const [habits, setHabits] = useState(() => {
    const saved = localStorage.getItem("studyHabits");
    return saved ? JSON.parse(saved) : [];
  });

  const [taskName, setTaskName] = useState("");
  const [subject, setSubject] = useState("");
  const [studyTime, setStudyTime] = useState("");
  const [taskDate, setTaskDate] = useState(todayString);
  const [selectedDate, setSelectedDate] = useState(todayString);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [habitName, setHabitName] = useState("");

  // Save tasks and habits
  useEffect(() => {
    localStorage.setItem("studyTasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("studyHabits", JSON.stringify(habits));
  }, [habits]);

  // Add or update task
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!taskName.trim() || !subject.trim() || !studyTime || !taskDate) {
      alert("Please fill all task fields");
      return;
    }

    if (editingTaskId !== null) {
      setTasks(
        tasks.map((task) =>
          task.id === editingTaskId
            ? {
                ...task,
                name: taskName,
                subject,
                time: studyTime,
                date: taskDate,
              }
            : task,
        ),
      );

      setEditingTaskId(null);
    } else {
      const newTask = {
        id: Date.now(),
        name: taskName,
        subject,
        time: studyTime,
        date: taskDate,
      };

      setTasks([...tasks, newTask]);
    }

    setTaskName("");
    setSubject("");
    setStudyTime("");
    setTaskDate(todayString);
  };

  // Edit task
  const editTask = (task) => {
    setTaskName(task.name);
    setSubject(task.subject);
    setStudyTime(task.time || "");
    setTaskDate(task.date || todayString);
    setEditingTaskId(task.id);
  };

  // Delete task
  const deleteTask = (id) => {
    setTasks(tasks.filter((task) => task.id !== id));

    if (editingTaskId === id) {
      cancelEdit();
    }
  };

  // Cancel editing
  const cancelEdit = () => {
    setTaskName("");
    setSubject("");
    setStudyTime("");
    setTaskDate(todayString);
    setEditingTaskId(null);
  };

  // Daily timetable
  const dailyTasks = tasks
    .filter((task) => (task.date || todayString) === selectedDate)
    .sort((a, b) => (a.time || "").localeCompare(b.time || ""));

  // Group tasks by subject
  const subjectGroups = dailyTasks.reduce((groups, task) => {
    if (!groups[task.subject]) {
      groups[task.subject] = [];
    }

    groups[task.subject].push(task);
    return groups;
  }, {});

  // Add new habit
  const addHabit = (e) => {
    e.preventDefault();

    if (!habitName.trim()) {
      alert("Please enter a habit name");
      return;
    }

    const newHabit = {
      id: Date.now(),
      name: habitName.trim(),
      completedDates: [],
    };

    setHabits([...habits, newHabit]);
    setHabitName("");
  };

  // Mark or unmark habit as completed today
  const toggleHabit = (id) => {
    setHabits(
      habits.map((habit) => {
        if (habit.id !== id) return habit;

        const isCompleted = habit.completedDates.includes(todayString);

        return {
          ...habit,
          completedDates: isCompleted
            ? habit.completedDates.filter((date) => date !== todayString)
            : [...habit.completedDates, todayString],
        };
      }),
    );
  };

  // Delete habit
  const deleteHabit = (id) => {
    setHabits(habits.filter((habit) => habit.id !== id));
  };

  // Calculate today's progress
  const completedHabits = habits.filter((habit) =>
    habit.completedDates.includes(todayString),
  ).length;

  const progress =
    habits.length === 0
      ? 0
      : Math.round((completedHabits / habits.length) * 100);

  return (
    <div className="dashboard">
      {/* Header */}
      <header>
        <h1>My Study Planner 📚</h1>
        <p>Plan your day. Build good habits. Achieve your goals!</p>
      </header>

      {/* Dashboard Cards */}
      <div className="dashboard-cards">
        <div className="card">
          <h2>📅 Daily Planner</h2>
          <p>Organize your daily study schedule.</p>
        </div>

        <div className="card">
          <h2>📖 Subjects</h2>
          <p>Manage subject-wise study plans.</p>
        </div>

        <div className="card">
          <h2>🎯 Habit Tracker</h2>
          <p>Build consistent study habits.</p>
        </div>
      </div>

      {/* Add Task */}
      <div className="task-section">
        <h2>
          {editingTaskId !== null ? "✏️ Edit Study Task" : "➕ Add Study Task"}
        </h2>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Enter task name"
            value={taskName}
            onChange={(e) => setTaskName(e.target.value)}
          />

          <input
            type="text"
            placeholder="Enter subject name"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />

          <label>Study Date</label>
          <input
            type="date"
            value={taskDate}
            onChange={(e) => setTaskDate(e.target.value)}
          />

          <label>Study Time</label>
          <input
            type="time"
            value={studyTime}
            onChange={(e) => setStudyTime(e.target.value)}
          />

          <button type="submit">
            {editingTaskId !== null ? "Update Task" : "Add Task"}
          </button>

          {editingTaskId !== null && (
            <button type="button" onClick={cancelEdit}>
              Cancel
            </button>
          )}
        </form>
      </div>

      {/* Daily Timetable */}
      <div className="task-section">
        <h2>📅 Daily Timetable</h2>

        <label>Select Date: </label>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
        />

        {dailyTasks.length === 0 ? (
          <p>No study tasks scheduled for this date.</p>
        ) : (
          dailyTasks.map((task) => (
            <div className="task-item" key={task.id}>
              <h3>{task.name}</h3>
              <p>📖 Subject: {task.subject}</p>
              <p>🕒 Time: {task.time || "Not specified"}</p>

              <button onClick={() => editTask(task)}>Edit</button>
              <button onClick={() => deleteTask(task.id)}>Delete</button>
            </div>
          ))
        )}
      </div>

      {/* Subject-wise Planner */}
      <div className="task-section">
        <h2>📚 Subject-wise Planner</h2>

        {Object.entries(subjectGroups).length === 0 ? (
          <p>No subjects available for this date.</p>
        ) : (
          Object.entries(subjectGroups).map(([subjectName, subjectTasks]) => (
            <div className="subject-group" key={subjectName}>
              <h3>{subjectName}</h3>

              {subjectTasks.map((task) => (
                <p key={task.id}>
                  • {task.name} - {task.time || "Time not specified"}
                </p>
              ))}
            </div>
          ))
        )}
      </div>

      {/* Habit Tracker */}
      <div className="task-section">
        <h2>🎯 Habit Tracker</h2>

        <form onSubmit={addHabit}>
          <input
            type="text"
            placeholder="Enter a daily habit"
            value={habitName}
            onChange={(e) => setHabitName(e.target.value)}
          />

          <button type="submit">Add Habit</button>
        </form>

        {/* Overall Progress */}
        <div className="progress-info">
          <h3>Today's Progress: {progress}%</h3>
          <p>
            {completedHabits} of {habits.length} habits completed
          </p>

          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Habit List */}
        {habits.length === 0 ? (
          <p>No habits added yet. Start building good habits!</p>
        ) : (
          habits.map((habit) => {
            const isCompleted = habit.completedDates.includes(todayString);
            const streak = calculateStreak(habit.completedDates);

            return (
              <div className="habit-item" key={habit.id}>
                <div>
                  <h3>{habit.name}</h3>
                  <p>🔥 Daily Streak: {streak} days</p>
                </div>

                <div className="habit-actions">
                  <button
                    className={isCompleted ? "completed-btn" : ""}
                    onClick={() => toggleHabit(habit.id)}
                  >
                    {isCompleted ? "Completed ✓" : "Mark Complete"}
                  </button>

                  <button onClick={() => deleteHabit(habit.id)}>Delete</button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default App;
