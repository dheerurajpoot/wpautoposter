"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useProject } from "@/context/project-context";
import { useAuth } from "@/context/auth-context";
import { useToast } from "@/components/ui/toast";
import {
  Globe,
  ChevronDown,
  Check,
  Plus,
  Sparkles,
  ExternalLink,
  Layers,
  ArrowRight,
  X,
  Loader2,
  Lock,
} from "lucide-react";

export function ProjectSwitcher() {
  const {
    projects,
    activeProject,
    loading,
    maxProjects,
    canCreateMore,
    selectProject,
    createProject,
  } = useProject();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [isOpen, setIsOpen] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  // Create form state
  const [newName, setNewName] = useState("");
  const [newWpUrl, setNewWpUrl] = useState("");
  const [newWpUser, setNewWpUser] = useState("");
  const [newWpPass, setNewWpPass] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (id: string) => {
    selectProject(id);
    setIsOpen(false);
    showToast("Project switched successfully", "success");
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      showToast("Please enter a project name", "error");
      return;
    }
    setIsSubmitting(true);
    try {
      const created = await createProject({
        name: newName.trim(),
        wp_base_url: newWpUrl.trim() || undefined,
        wp_api_user: newWpUser.trim() || undefined,
        wp_app_password: newWpPass.trim() || undefined,
      });
      selectProject(created.id, created);
      showToast(`Project "${created.name}" created and switched!`, "success");
      setShowCreateModal(false);
      setNewName("");
      setNewWpUrl("");
      setNewWpUser("");
      setNewWpPass("");
      setIsOpen(false);
    } catch (err: any) {
      showToast(err.message || "Failed to create project", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getCleanDomain = (url?: string | null) => {
    if (!url) return "No WP connected";
    try {
      const parsed = new URL(url.startsWith("http") ? url : `https://${url}`);
      return parsed.hostname.replace(/^www\./, "");
    } catch {
      return url.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    }
  };

  if (loading && !activeProject) {
    return (
      <div className="px-3.5 py-2.5 mx-3 my-2 rounded-xl bg-slate-800/60 border border-slate-700/50 animate-pulse flex items-center space-x-2.5">
        <div className="w-7 h-7 rounded-lg bg-slate-700" />
        <div className="flex-1 space-y-1">
          <div className="h-3 bg-slate-700 rounded w-20" />
          <div className="h-2 bg-slate-700/60 rounded w-16" />
        </div>
      </div>
    );
  }

  const isConnected = Boolean(activeProject?.wp_base_url && activeProject?.wp_api_user);

  return (
    <div className="relative px-3 py-2 shrink-0" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        type="button"
        className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/70 hover:border-slate-600 transition text-left group"
        aria-label="Switch website project"
      >
        <div className="flex items-center space-x-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-indigo-700 text-white flex items-center justify-center font-bold text-xs shadow-xs shrink-0">
            {activeProject?.name ? activeProject.name.slice(0, 2).toUpperCase() : <Globe className="w-4 h-4" />}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center space-x-1.5">
              <span className="text-xs font-semibold text-white truncate block">
                {activeProject?.name || "Default Website"}
              </span>
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                  isConnected ? "bg-emerald-400" : "bg-slate-500"
                }`}
                title={isConnected ? "WordPress connected" : "WordPress not configured"}
              />
            </div>
            <span className="text-[10px] text-slate-400 truncate block">
              {getCleanDomain(activeProject?.wp_base_url)}
            </span>
          </div>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 group-hover:text-slate-200 transition shrink-0 ml-1.5 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute left-3 right-3 top-full mt-1.5 bg-slate-900 border border-slate-700/80 rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          <div className="px-3 py-2 border-b border-slate-800 flex items-center justify-between bg-slate-950/40">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
              <Layers className="w-3 h-3 text-indigo-400" />
              <span>Projects ({projects.length}/{maxProjects})</span>
            </span>
            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-indigo-950/70 text-indigo-300 border border-indigo-800/50 uppercase">
              {user?.subscription_tier || "Free"}
            </span>
          </div>

          <div className="max-h-56 overflow-y-auto p-1.5 space-y-1 sidebar-scrollbar">
            {projects.map((p) => {
              const isSelected = p.id === activeProject?.id;
              const hasWp = Boolean(p.wp_base_url && p.wp_api_user);
              return (
                <button
                  key={p.id}
                  onClick={() => handleSelect(p.id)}
                  type="button"
                  className={`w-full flex items-center justify-between p-2 rounded-lg text-left transition ${
                    isSelected
                      ? "bg-indigo-600/20 text-white border border-indigo-500/30"
                      : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                  }`}
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <div
                      className={`w-7 h-7 rounded-md flex items-center justify-center font-bold text-[11px] shrink-0 ${
                        isSelected
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-800 text-slate-300 border border-slate-700"
                      }`}
                    >
                      {p.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center space-x-1.5">
                        <span className="text-xs font-medium truncate block">{p.name}</span>
                        {p.is_default && (
                          <span className="text-[9px] px-1 rounded bg-slate-700 text-slate-300 font-semibold">
                            Default
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 truncate block">
                        {getCleanDomain(p.wp_base_url)}
                      </span>
                    </div>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-indigo-400 shrink-0 ml-2" />}
                </button>
              );
            })}
          </div>

          {/* Action Footer */}
          <div className="p-1.5 border-t border-slate-800 bg-slate-950/50">
            {canCreateMore ? (
              <button
                onClick={() => {
                  setIsOpen(false);
                  setShowCreateModal(true);
                }}
                type="button"
                className="w-full flex items-center justify-center space-x-1.5 py-1.5 px-3 rounded-lg text-xs font-semibold text-indigo-300 hover:text-white hover:bg-indigo-600/20 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Website Project</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  setIsOpen(false);
                  setShowUpgradeModal(true);
                }}
                type="button"
                className="w-full flex items-center justify-between py-1.5 px-2.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-amber-500/10 to-amber-500/5 hover:from-amber-500/20 hover:to-amber-500/10 text-amber-300 border border-amber-500/30 transition"
              >
                <span className="flex items-center space-x-1.5">
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Max Projects Reached</span>
                </span>
                <span className="text-[10px] underline font-bold">Upgrade</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* CREATE NEW PROJECT MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden text-slate-800">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                  <Globe className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Add New WordPress Project</h3>
                  <p className="text-xs text-slate-500">Isolate keywords, prompts, and site settings</p>
                </div>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-md"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Project / Site Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. My Tech Blog, Client Portal"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  WordPress Website URL (Optional)
                </label>
                <input
                  type="url"
                  placeholder="https://example.com"
                  value={newWpUrl}
                  onChange={(e) => setNewWpUrl(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    WP Username (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="admin"
                    value={newWpUser}
                    onChange={(e) => setNewWpUser(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Application Password (Optional)
                  </label>
                  <input
                    type="password"
                    placeholder="xxxx xxxx xxxx xxxx"
                    value={newWpPass}
                    onChange={(e) => setNewWpPass(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <p className="text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                💡 You can also configure WordPress credentials and scheduling anytime in the{" "}
                <span className="font-semibold text-indigo-600">Connect & Settings</span> tab.
              </p>

              <div className="pt-2 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 text-xs font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition flex items-center space-x-1.5 shadow-sm disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Creating...</span>
                    </>
                  ) : (
                    <span>Create Project</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PLAN LIMIT REACHED MODAL */}
      {showUpgradeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden text-slate-800">
            <div className="p-6 text-center space-y-4">
              <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl mx-auto flex items-center justify-center shadow-xs">
                <Sparkles className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-slate-900 text-base">Project Limit Reached</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Your current plan <span className="font-bold text-indigo-600 capitalize">({user?.subscription_tier || "Starter"})</span> allows up to <span className="font-bold">{maxProjects} active project</span>.
                </p>
              </div>

              <div className="bg-slate-50 rounded-xl p-3.5 text-left border border-slate-100 text-xs space-y-2">
                <div className="font-semibold text-slate-700">Multi-Site Project Limits:</div>
                <div className="flex justify-between text-slate-600">
                  <span>Free & Starter:</span>
                  <span className="font-medium text-slate-900">1 Project</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Pro Publisher:</span>
                  <span className="font-semibold text-indigo-600">Up to 5 Projects</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Agency Elite:</span>
                  <span className="font-semibold text-indigo-600">Up to 25 Projects</span>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-center space-x-3">
                <button
                  type="button"
                  onClick={() => setShowUpgradeModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition"
                >
                  Close
                </button>
                <Link
                  href="/billing"
                  onClick={() => setShowUpgradeModal(false)}
                  className="px-5 py-2 text-xs font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition flex items-center space-x-1.5 shadow-sm"
                >
                  <span>Upgrade Subscription</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
