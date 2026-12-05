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
    showToast("Workspace switched successfully", "success");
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
      <div className="px-3 py-2.5">
        <div className="p-2.5 rounded-xl bg-white/[0.05] border border-white/10 animate-pulse flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-white/10" />
          <div className="flex-1 space-y-1.5">
            <div className="h-3 bg-white/15 rounded w-24" />
            <div className="h-2 bg-white/10 rounded w-16" />
          </div>
        </div>
      </div>
    );
  }

  const isConnected = Boolean(activeProject?.wp_base_url && activeProject?.wp_api_user);

  return (
    <div className="relative px-3 py-2.5 shrink-0" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        type="button"
        className="w-full flex items-center justify-between p-2.5 rounded-xl bg-white/[0.055] hover:bg-white/[0.09] border border-white/[0.11] hover:border-[#f27a2e]/45 transition text-left group"
        aria-label="Switch website project"
      >
        <div className="flex items-center space-x-2.5 min-w-0">
          <div
            className="w-8 h-8 rounded-lg text-white flex items-center justify-center font-extrabold text-xs shadow-sm shrink-0"
            style={{ background: "linear-gradient(135deg, #fb923c, #e14d2a)" }}
          >
            {activeProject?.name ? activeProject.name.slice(0, 2).toUpperCase() : <Globe className="w-4 h-4" />}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center space-x-1.5">
              <span className="text-xs font-bold text-white truncate block">
                {activeProject?.name || "Default Website"}
              </span>
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                  isConnected ? "bg-[#22c55e]" : "bg-[#f27a2e]"
                }`}
                title={isConnected ? "WordPress connected" : "WordPress not configured"}
              />
            </div>
            <span className="text-[10.5px] text-[#93a6c0] truncate block font-mono">
              {getCleanDomain(activeProject?.wp_base_url)}
            </span>
          </div>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-[#8b9bb0] group-hover:text-white transition shrink-0 ml-1.5 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          className="absolute left-3 right-3 top-full mt-1.5 rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
          style={{
            background: "#111a2e",
            border: "1px solid rgba(255, 255, 255, 0.14)",
          }}
        >
          <div className="px-3 py-2 border-b border-white/10 flex items-center justify-between bg-black/25">
            <span className="text-[10.5px] font-bold text-[#93a6c0] uppercase tracking-wider font-mono flex items-center space-x-1.5">
              <Layers className="w-3 h-3 text-[#f27a2e]" />
              <span>
                Sites ({projects.length}/{maxProjects})
              </span>
            </span>
            <span
              className="text-[9.5px] font-bold px-2 py-0.5 rounded-full uppercase font-mono"
              style={{
                background: "rgba(242, 122, 46, 0.18)",
                color: "#ffba8c",
                border: "1px solid rgba(242, 122, 46, 0.35)",
              }}
            >
              {user?.subscription_tier || "Free"}
            </span>
          </div>

          <div className="max-h-56 overflow-y-auto p-1.5 space-y-1 sidebar-scrollbar">
            {projects.map((p) => {
              const isSelected = p.id === activeProject?.id;
              return (
                <button
                  key={p.id}
                  onClick={() => handleSelect(p.id)}
                  type="button"
                  className={`w-full flex items-center justify-between p-2 rounded-lg text-left transition ${
                    isSelected
                      ? "bg-[#f27a2e]/18 text-white border border-[#f27a2e]/40"
                      : "text-[#c5d1e3] hover:bg-white/[0.06] hover:text-white border border-transparent"
                  }`}
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <div
                      className={`w-7 h-7 rounded-md flex items-center justify-center font-bold text-[11px] shrink-0 ${
                        isSelected
                          ? "bg-[#f27a2e] text-white"
                          : "bg-white/[0.07] text-[#c5d1e3] border border-white/10"
                      }`}
                    >
                      {p.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center space-x-1.5">
                        <span className="text-xs font-semibold truncate block">{p.name}</span>
                        {p.is_default && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-white/10 text-[#bac7db] font-semibold">
                            Default
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-[#8b9bb0] truncate block font-mono">
                        {getCleanDomain(p.wp_base_url)}
                      </span>
                    </div>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-[#ffba8c] shrink-0 ml-2" />}
                </button>
              );
            })}
          </div>

          {/* Action Footer */}
          <div className="p-1.5 border-t border-white/10 bg-black/25">
            {canCreateMore ? (
              <button
                onClick={() => {
                  setIsOpen(false);
                  setShowCreateModal(true);
                }}
                type="button"
                className="w-full flex items-center justify-center space-x-1.5 py-2 px-3 rounded-lg text-xs font-bold text-[#ffba8c] hover:text-white hover:bg-[#f27a2e]/20 transition"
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
                className="w-full flex items-center justify-between py-2 px-2.5 rounded-lg text-xs font-bold bg-[#f27a2e]/15 hover:bg-[#f27a2e]/25 text-[#ffba8c] border border-[#f27a2e]/35 transition"
              >
                <span className="flex items-center space-x-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#f27a2e]" />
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0d1526]/75 backdrop-blur-xs animate-in fade-in duration-150">
          <div
            className="bg-white rounded-[22px] max-w-md w-full shadow-2xl overflow-hidden"
            style={{ border: "1px solid rgba(29, 41, 63, 0.12)", color: "#1d293f" }}
          >
            <div
              className="px-6 py-4 flex items-center justify-between"
              style={{ background: "#fdf8f0", borderBottom: "1px solid rgba(29, 41, 63, 0.09)" }}
            >
              <div className="flex items-center space-x-2.5">
                <div
                  className="p-2 rounded-xl"
                  style={{ background: "#fdece0", color: "#c6510c" }}
                >
                  <Globe className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-[#1d293f] text-sm">Add New WordPress Project</h3>
                  <p className="text-xs text-[#5a6578]">Isolate keywords, prompts, and site settings</p>
                </div>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-[#5a6578] hover:text-[#1d293f] p-1 rounded-lg hover:bg-black/5 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#1d293f] mb-1">
                  Project / Site Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. My Tech Blog, Client Portal"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-[#fdf8f0] border border-[#1d293f]/15 text-[#1d293f] focus:bg-white focus:outline-none focus:border-[#2563eb]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1d293f] mb-1">
                  WordPress Website URL (Optional)
                </label>
                <input
                  type="url"
                  placeholder="https://example.com"
                  value={newWpUrl}
                  onChange={(e) => setNewWpUrl(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-[#fdf8f0] border border-[#1d293f]/15 text-[#1d293f] focus:bg-white focus:outline-none focus:border-[#2563eb]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#1d293f] mb-1">
                    WP Username (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="admin"
                    value={newWpUser}
                    onChange={(e) => setNewWpUser(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-[#fdf8f0] border border-[#1d293f]/15 text-[#1d293f] focus:bg-white focus:outline-none focus:border-[#2563eb]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1d293f] mb-1">
                    Application Password
                  </label>
                  <input
                    type="password"
                    placeholder="xxxx xxxx xxxx xxxx"
                    value={newWpPass}
                    onChange={(e) => setNewWpPass(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-[#fdf8f0] border border-[#1d293f]/15 text-[#1d293f] focus:bg-white focus:outline-none focus:border-[#2563eb]"
                  />
                </div>
              </div>

              <p
                className="text-[11px] p-2.5 rounded-xl"
                style={{ background: "#fdf8f0", color: "#5a6578", border: "1px solid rgba(29,41,63,0.08)" }}
              >
                You can also configure WordPress REST credentials and drip schedules anytime in{" "}
                <span className="font-bold text-[#2563eb]">Connect &amp; Settings</span>.
              </p>

              <div className="pt-2 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#5a6578] hover:text-[#1d293f] rounded-full hover:bg-[#fdf8f0] transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 text-xs font-bold bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-full transition flex items-center space-x-1.5 shadow-sm disabled:opacity-60"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0d1526]/75 backdrop-blur-xs animate-in fade-in duration-150">
          <div
            className="bg-white rounded-[22px] max-w-md w-full shadow-2xl overflow-hidden"
            style={{ border: "1px solid rgba(29, 41, 63, 0.12)", color: "#1d293f" }}
          >
            <div className="p-6 text-center space-y-4">
              <div
                className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center"
                style={{ background: "#fdece0", color: "#c6510c" }}
              >
                <Sparkles className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-extrabold text-[#1d293f] text-lg">Project Limit Reached</h3>
                <p className="text-xs text-[#5a6578] leading-relaxed">
                  Your current plan{" "}
                  <span className="font-bold text-[#c6510c] capitalize">({user?.subscription_tier || "Starter"})</span>{" "}
                  allows up to <span className="font-bold text-[#1d293f]">{maxProjects} active project{maxProjects === 1 ? "" : "s"}</span>.
                </p>
              </div>

              <div
                className="rounded-xl p-3.5 text-left text-xs space-y-2"
                style={{ background: "#fdf8f0", border: "1px solid rgba(29,41,63,0.09)" }}
              >
                <div className="font-bold text-[#1d293f]">Multi-Site Project Limits:</div>
                <div className="flex justify-between text-[#5a6578]">
                  <span>Free &amp; Starter:</span>
                  <span className="font-semibold text-[#1d293f]">1 Project</span>
                </div>
                <div className="flex justify-between text-[#5a6578]">
                  <span>Pro Publisher:</span>
                  <span className="font-bold text-[#c6510c]">Up to 5 Projects</span>
                </div>
                <div className="flex justify-between text-[#5a6578]">
                  <span>Agency Scale:</span>
                  <span className="font-bold text-[#2563eb]">Up to 25 Projects</span>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-center space-x-3">
                <button
                  type="button"
                  onClick={() => setShowUpgradeModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#5a6578] hover:text-[#1d293f] rounded-full hover:bg-[#fdf8f0] transition"
                >
                  Close
                </button>
                <Link
                  href="/billing"
                  onClick={() => setShowUpgradeModal(false)}
                  className="px-5 py-2 text-xs font-bold bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-full transition flex items-center space-x-1.5 shadow-sm"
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
