"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { ProjectRecord, apiFetch, getActiveProjectId, setActiveProjectId } from "@/lib/api";
import { useAuth } from "./auth-context";

interface ProjectContextType {
  projects: ProjectRecord[];
  activeProject: ProjectRecord | null;
  loading: boolean;
  maxProjects: number;
  canCreateMore: boolean;
  selectProject: (projectId: string, projectOverride?: ProjectRecord) => void;
  refreshProjects: () => Promise<ProjectRecord[]>;
  createProject: (data: {
    name: string;
    wp_base_url?: string;
    wp_api_user?: string;
    wp_app_password?: string;
    publish_posture?: string;
  }) => Promise<ProjectRecord>;
  updateProject: (id: string, data: Partial<ProjectRecord> & Record<string, any>) => Promise<ProjectRecord>;
  deleteProject: (id: string) => Promise<void>;
  setDefaultProject: (id: string) => Promise<void>;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export function ProjectProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [activeProject, setActiveProjectState] = useState<ProjectRecord | null>(null);
  const [loading, setLoading] = useState(true);

  // Maximum allowed projects according to subscription tier
  const tier = user?.subscription_tier?.toLowerCase() || "free";
  const maxProjects = tier === "agency" ? 25 : tier === "pro" ? 5 : 1;
  const canCreateMore = projects.length < maxProjects;

  const refreshProjects = useCallback(async (): Promise<ProjectRecord[]> => {
    if (!user) {
      setProjects([]);
      setActiveProjectState(null);
      setLoading(false);
      return [];
    }
    try {
      setLoading(true);
      const res = await apiFetch<{ projects: ProjectRecord[] }>("/api/dashboard/projects");
      const list = res.projects || [];
      setProjects(list);

      const savedId = getActiveProjectId();
      let matched = list.find((p) => p.id === savedId);
      if (!matched) {
        matched = list.find((p) => p.is_default) || list[0] || null;
      }

      if (matched) {
        setActiveProjectId(matched.id);
        setActiveProjectState(matched);
      } else {
        setActiveProjectState(null);
      }
      return list;
    } catch (err) {
      console.error("Failed to load projects:", err);
      return [];
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshProjects();
  }, [refreshProjects]);

  const selectProject = (projectId: string, projectOverride?: ProjectRecord) => {
    const found = projectOverride || projects.find((p) => p.id === projectId);
    if (found) {
      setActiveProjectId(found.id);
      setActiveProjectState(found);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("project-changed", { detail: found }));
      }
    } else if (projectId) {
      setActiveProjectId(projectId);
    }
  };

  const createProject = async (data: {
    name: string;
    wp_base_url?: string;
    wp_api_user?: string;
    wp_app_password?: string;
    publish_posture?: string;
  }) => {
    const res = await apiFetch<{ ok: boolean; project: ProjectRecord }>("/api/dashboard/projects", {
      method: "POST",
      body: data as any,
    });
    const created = res.project;
    setProjects((prev) => {
      const filtered = prev.filter((p) => p.id !== created.id);
      return [...filtered, created];
    });
    // Immediately select and switch to the newly created project
    setActiveProjectId(created.id);
    setActiveProjectState(created);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("project-changed", { detail: created }));
    }
    return created;
  };

  const updateProject = async (id: string, data: Partial<ProjectRecord> & Record<string, any>) => {
    const res = await apiFetch<{ ok: boolean; project: ProjectRecord }>(`/api/dashboard/projects/${id}`, {
      method: "PUT",
      body: data as any,
    });
    const updated = res.project;
    setProjects((prev) => prev.map((p) => (p.id === id ? updated : p)));
    if (activeProject?.id === id) {
      setActiveProjectState(updated);
    }
    return updated;
  };

  const deleteProject = async (id: string) => {
    await apiFetch<{ ok: boolean }>(`/api/dashboard/projects/${id}`, {
      method: "DELETE",
    });
    const remaining = projects.filter((p) => p.id !== id);
    setProjects(remaining);
    if (activeProject?.id === id) {
      const nextActive = remaining.find((p) => p.is_default) || remaining[0] || null;
      if (nextActive) {
        selectProject(nextActive.id);
      } else {
        setActiveProjectState(null);
      }
    }
  };

  const setDefaultProject = async (id: string) => {
    await apiFetch<{ ok: boolean }>(`/api/dashboard/projects/${id}/set-default`, {
      method: "POST",
    });
    setProjects((prev) =>
      prev.map((p) => ({
        ...p,
        is_default: p.id === id,
      }))
    );
  };

  return (
    <ProjectContext.Provider
      value={{
        projects,
        activeProject,
        loading,
        maxProjects,
        canCreateMore,
        selectProject,
        refreshProjects,
        createProject,
        updateProject,
        deleteProject,
        setDefaultProject,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
}

export function useProject() {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error("useProject must be used within a ProjectProvider");
  }
  return context;
}
