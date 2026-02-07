'use client';

import { useState, useEffect } from 'react';
import {
  Employee,
  Department,
  Attendance,
  Leave,
  Task,
  Project,
  Meeting,
  DashboardStats,
} from '@/types';

// Generate unique ID
const generateId = () => Math.random().toString(36).substring(2, 15);

// Initial sample data
const initialDepartments: Department[] = [
  {
    id: '1',
    name: 'Engineering',
    description: 'Software development and IT infrastructure',
    budget: 500000,
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    name: 'Human Resources',
    description: 'Employee management and recruitment',
    budget: 150000,
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    name: 'Sales',
    description: 'Sales and customer relations',
    budget: 300000,
    createdAt: new Date().toISOString(),
  },
  {
    id: '4',
    name: 'Marketing',
    description: 'Marketing and brand management',
    budget: 200000,
    createdAt: new Date().toISOString(),
  },
];

const initialEmployees: Employee[] = [
  {
    id: '1',
    firstName: 'John',
    lastName: 'Smith',
    email: 'john.smith@company.com',
    phone: '+1-555-0101',
    departmentId: '1',
    position: 'Senior Developer',
    joinDate: '2023-01-15',
    salary: 95000,
    status: 'active',
    address: '123 Main St, New York, NY',
  },
  {
    id: '2',
    firstName: 'Sarah',
    lastName: 'Johnson',
    email: 'sarah.johnson@company.com',
    phone: '+1-555-0102',
    departmentId: '2',
    position: 'HR Manager',
    joinDate: '2022-06-01',
    salary: 75000,
    status: 'active',
    address: '456 Oak Ave, Los Angeles, CA',
  },
  {
    id: '3',
    firstName: 'Michael',
    lastName: 'Chen',
    email: 'michael.chen@company.com',
    phone: '+1-555-0103',
    departmentId: '3',
    position: 'Sales Lead',
    joinDate: '2023-03-20',
    salary: 80000,
    status: 'active',
    address: '789 Pine Rd, Chicago, IL',
  },
  {
    id: '4',
    firstName: 'Emily',
    lastName: 'Davis',
    email: 'emily.davis@company.com',
    phone: '+1-555-0104',
    departmentId: '4',
    position: 'Marketing Director',
    joinDate: '2022-09-10',
    salary: 85000,
    status: 'active',
    address: '321 Elm St, Miami, FL',
  },
  {
    id: '5',
    firstName: 'David',
    lastName: 'Wilson',
    email: 'david.wilson@company.com',
    phone: '+1-555-0105',
    departmentId: '1',
    position: 'Junior Developer',
    joinDate: '2024-01-10',
    salary: 60000,
    status: 'active',
    address: '654 Maple Dr, Seattle, WA',
  },
];

const initialTasks: Task[] = [
  {
    id: '1',
    title: 'Complete Q1 Report',
    description: 'Prepare and submit the quarterly financial report',
    assigneeId: '2',
    status: 'in_progress',
    priority: 'high',
    dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Update Website Design',
    description: 'Redesign the company website homepage',
    assigneeId: '1',
    status: 'todo',
    priority: 'medium',
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    title: 'Client Presentation',
    description: 'Prepare slides for upcoming client meeting',
    assigneeId: '3',
    status: 'review',
    priority: 'urgent',
    dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
  },
];

const initialLeaves: Leave[] = [
  {
    id: '1',
    employeeId: '5',
    type: 'vacation',
    startDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    reason: 'Family vacation to Hawaii',
    status: 'pending',
    appliedAt: new Date().toISOString(),
  },
];

const initialMeetings: Meeting[] = [
  {
    id: '1',
    title: 'Weekly Team Standup',
    description: 'Regular team sync meeting',
    startTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    endTime: new Date(Date.now() + 24 * 60 * 60 * 1000 + 60 * 60 * 1000).toISOString(),
    room: 'Conference Room A',
    attendees: ['1', '2', '3'],
    organizerId: '2',
    createdAt: new Date().toISOString(),
  },
];

// Custom hook for localStorage state
function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(initialValue);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const item = window.localStorage.getItem(key);
        if (item) {
          setStoredValue(JSON.parse(item));
        }
      } catch (error) {
        console.error(error);
      }
      setIsInitialized(true);
    }
  }, [key]);

  const setValue = (value: T | ((prev: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.error(error);
    }
  };

  return [storedValue, setValue];
}

// Main store hook
export function useStore() {
  const [employees, setEmployees] = useLocalStorage<Employee[]>('employees', initialEmployees);
  const [departments, setDepartments] = useLocalStorage<Department[]>('departments', initialDepartments);
  const [attendance, setAttendance] = useLocalStorage<Attendance[]>('attendance', []);
  const [leaves, setLeaves] = useLocalStorage<Leave[]>('leaves', initialLeaves);
  const [tasks, setTasks] = useLocalStorage<Task[]>('tasks', initialTasks);
  const [projects, setProjects] = useLocalStorage<Project[]>('projects', []);
  const [meetings, setMeetings] = useLocalStorage<Meeting[]>('meetings', initialMeetings);

  // Employee actions
  const addEmployee = (employee: Omit<Employee, 'id'>) => {
    const newEmployee = { ...employee, id: generateId() };
    setEmployees((prev) => [...prev, newEmployee]);
    return newEmployee;
  };

  const updateEmployee = (id: string, updates: Partial<Employee>) => {
    setEmployees((prev) =>
      prev.map((emp) => (emp.id === id ? { ...emp, ...updates } : emp))
    );
  };

  const deleteEmployee = (id: string) => {
    setEmployees((prev) => prev.filter((emp) => emp.id !== id));
  };

  // Department actions
  const addDepartment = (department: Omit<Department, 'id' | 'createdAt'>) => {
    const newDepartment = { ...department, id: generateId(), createdAt: new Date().toISOString() };
    setDepartments((prev) => [...prev, newDepartment]);
    return newDepartment;
  };

  const updateDepartment = (id: string, updates: Partial<Department>) => {
    setDepartments((prev) =>
      prev.map((dept) => (dept.id === id ? { ...dept, ...updates } : dept))
    );
  };

  const deleteDepartment = (id: string) => {
    setDepartments((prev) => prev.filter((dept) => dept.id !== id));
    // Update employees in this department
    setEmployees((prev) =>
      prev.map((emp) => (emp.departmentId === id ? { ...emp, departmentId: '' } : emp))
    );
  };

  // Attendance actions
  const checkIn = (employeeId: string, notes?: string) => {
    const today = new Date().toISOString().split('T')[0];
    const now = new Date().toISOString();
    
    const existingAttendance = attendance.find(
      (a) => a.employeeId === employeeId && a.date === today
    );

    if (existingAttendance) {
      setAttendance((prev) =>
        prev.map((a) =>
          a.id === existingAttendance.id
            ? { ...a, checkOut: null, status: 'present', notes }
            : a
        )
      );
    } else {
      const newAttendance: Attendance = {
        id: generateId(),
        employeeId,
        date: today,
        checkIn: now,
        checkOut: null,
        status: 'present',
        notes,
      };
      setAttendance((prev) => [...prev, newAttendance]);
    }
  };

  const checkOut = (employeeId: string) => {
    const today = new Date().toISOString().split('T')[0];
    const now = new Date().toISOString();

    setAttendance((prev) =>
      prev.map((a) =>
        a.employeeId === employeeId && a.date === today
          ? { ...a, checkOut: now }
          : a
      )
    );
  };

  const markAttendance = (attendanceData: Omit<Attendance, 'id'>) => {
    const existingAttendance = attendance.find(
      (a) => a.employeeId === attendanceData.employeeId && a.date === attendanceData.date
    );

    if (existingAttendance) {
      setAttendance((prev) =>
        prev.map((a) =>
          a.id === existingAttendance.id ? { ...a, ...attendanceData } : a
        )
      );
    } else {
      const newAttendance = { ...attendanceData, id: generateId() };
      setAttendance((prev) => [...prev, newAttendance]);
    }
  };

  // Leave actions
  const applyLeave = (leave: Omit<Leave, 'id' | 'appliedAt' | 'status'>) => {
    const newLeave: Leave = {
      ...leave,
      id: generateId(),
      status: 'pending',
      appliedAt: new Date().toISOString(),
    };
    setLeaves((prev) => [...prev, newLeave]);
    return newLeave;
  };

  const updateLeaveStatus = (id: string, status: Leave['status'], approvedBy?: string) => {
    setLeaves((prev) =>
      prev.map((leave) =>
        leave.id === id
          ? { ...leave, status, approvedBy, approvedAt: new Date().toISOString() }
          : leave
      )
    );
  };

  const deleteLeave = (id: string) => {
    setLeaves((prev) => prev.filter((leave) => leave.id !== id));
  };

  // Task actions
  const addTask = (task: Omit<Task, 'id' | 'createdAt'>) => {
    const newTask = { ...task, id: generateId(), createdAt: new Date().toISOString() };
    setTasks((prev) => [...prev, newTask]);
    return newTask;
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    const updatedTasks = tasks.map((task) => {
      if (task.id === id) {
        const updated = { ...task, ...updates };
        if (updates.status === 'done' && task.status !== 'done') {
          updated.completedAt = new Date().toISOString();
        }
        return updated;
      }
      return task;
    });
    setTasks(updatedTasks);
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  // Project actions
  const addProject = (project: Omit<Project, 'id'>) => {
    const newProject = { ...project, id: generateId() };
    setProjects((prev) => [...prev, newProject]);
    return newProject;
  };

  const updateProject = (id: string, updates: Partial<Project>) => {
    setProjects((prev) =>
      prev.map((proj) => (proj.id === id ? { ...proj, ...updates } : proj))
    );
  };

  const deleteProject = (id: string) => {
    setProjects((prev) => prev.filter((proj) => proj.id !== id));
  };

  // Meeting actions
  const addMeeting = (meeting: Omit<Meeting, 'id' | 'createdAt'>) => {
    const newMeeting = { ...meeting, id: generateId(), createdAt: new Date().toISOString() };
    setMeetings((prev) => [...prev, newMeeting]);
    return newMeeting;
  };

  const updateMeeting = (id: string, updates: Partial<Meeting>) => {
    setMeetings((prev) =>
      prev.map((meet) => (meet.id === id ? { ...meet, ...updates } : meet))
    );
  };

  const deleteMeeting = (id: string) => {
    setMeetings((prev) => prev.filter((meet) => meet.id !== id));
  };

  // Get dashboard stats
  const getDashboardStats = (): DashboardStats => {
    const today = new Date().toISOString().split('T')[0];
    const todayAttendance = attendance.filter(
      (a) => a.date === today && (a.status === 'present' || a.status === 'late')
    ).length;

    return {
      totalEmployees: employees.length,
      activeEmployees: employees.filter((e) => e.status === 'active').length,
      departmentsCount: departments.length,
      pendingLeaves: leaves.filter((l) => l.status === 'pending').length,
      todayAttendance,
      activeTasks: tasks.filter((t) => t.status !== 'done').length,
      upcomingMeetings: meetings.filter(
        (m) => new Date(m.startTime) > new Date()
      ).length,
    };
  };

  // Helper functions
  const getEmployeeById = (id: string) => employees.find((e) => e.id === id);
  const getDepartmentById = (id: string) => departments.find((d) => d.id === id);
  const getTaskById = (id: string) => tasks.find((t) => t.id === id);
  const getEmployeesByDepartment = (departmentId: string) =>
    employees.filter((e) => e.departmentId === departmentId);

  return {
    // Data
    employees,
    departments,
    attendance,
    leaves,
    tasks,
    projects,
    meetings,
    
    // Actions
    addEmployee,
    updateEmployee,
    deleteEmployee,
    addDepartment,
    updateDepartment,
    deleteDepartment,
    checkIn,
    checkOut,
    markAttendance,
    applyLeave,
    updateLeaveStatus,
    deleteLeave,
    addTask,
    updateTask,
    deleteTask,
    addProject,
    updateProject,
    deleteProject,
    addMeeting,
    updateMeeting,
    deleteMeeting,
    
    // Stats & Helpers
    getDashboardStats,
    getEmployeeById,
    getDepartmentById,
    getTaskById,
    getEmployeesByDepartment,
  };
}
