import axios from "axios";
import { useEffect, useState } from "react";
import {
  LayoutDashboard, Inbox, CalendarDays, Bot,
  Send, Clock, Settings, Search, Bell,
  Plus, ShieldCheck, Activity, Sparkles,
  Mail, ArrowUpRight, CheckCircle2,
  AlertCircle, Menu, X, Zap
} from "lucide-react";

const navItems = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Smart Inbox", icon: Inbox },
  { name: "AI Assistant", icon: Bot },
  { name: "Calendar", icon: CalendarDays },
  { name: "Sent Replies", icon: Send },
  { name: "Approvals", icon: ShieldCheck },
  { name: "Activity Logs", icon: Activity },
];

const emails = [
  { initials: "JD", name: "John Davidson", subject: "Project Review Meeting", message: "Can we schedule a review meeting tomorrow?", time: "10:42 AM", tag: "Urgent", color: "red" },
  { initials: "SK", name: "Sarah Kim", subject: "Quarterly Performance Report", message: "Please review the attached quarterly report.", time: "09:18 AM", tag: "Important", color: "amber" },
  { initials: "MR", name: "Michael Ross", subject: "Website Development Update", message: "The latest development changes are ready.", time: "Yesterday", tag: "Normal", color: "blue" },
];

function App() {
  const [active, setActive] = useState("Overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [agentActive, setAgentActive] = useState(true);
  const [dashboard, setDashboard] = useState(null);
  const [apiError, setApiError] = useState("");
  const [emails, setEmails] = useState([]);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState("");
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [replyDraft, setReplyDraft] = useState("");
  const [replyLoading, setReplyLoading] = useState(false);
  const [replyError, setReplyError] = useState("");
  const [approvalStatus, setApprovalStatus] = useState("");
  const [approvals, setApprovals] = useState([]);
  const [approvalLoading, setApprovalLoading] = useState(false);
  const [approvalError, setApprovalError] = useState("");
  const [gmailConnected, setGmailConnected] = useState(false);
  const [gmailLoading, setGmailLoading] = useState(true);
  const [gmailError, setGmailError] = useState("");
  const [approvalRecordId, setApprovalRecordId] = useState(null);
  const [sendLoading, setSendLoading] = useState(false);
  const [sendMessage, setSendMessage] = useState("");
  const [replySent, setReplySent] = useState(false);
  const [sentReplies, setSentReplies] = useState([]);
  const [sentLoading, setSentLoading] = useState(false);
  const [sentError, setSentError] = useState("");
  const [approvalFilter, setApprovalFilter] = useState("pending");
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All");

  useEffect(() => {
    axios.get("http://127.0.0.1:8000/api/dashboard")
      .then((response) => {
        setDashboard(response.data);
      })
      .catch((error) => {
        console.error("API Error:", error);
        setApiError("Backend connection failed");
      });
  }, []);
  useEffect(() => {
    const loadEmails = async () => {
      try {
        setAnalysisLoading(true);
        setAnalysisError("");

        // Fetch real Gmail emails
        const emailResponse = await axios.get(
          "http://127.0.0.1:8000/api/gmail/emails"
        );

        const fetchedEmails = emailResponse.data.emails || [];

        // Show emails immediately, even before AI analysis finishes
        setEmails(fetchedEmails);

        if (fetchedEmails.length === 0) {
          return;
        }

        // Send emails to Gemini analysis API
        const analysisResponse = await axios.post(
          "http://127.0.0.1:8000/api/analyze-emails",
          {
            emails: fetchedEmails.slice(0, 10).map((email) => ({
              id: email.id,
              sender: email.sender,
              subject: email.subject,
              message: email.message
            }))
          }
        );

        const analysisMap = new Map(
          (analysisResponse.data.analyses || []).map((item) => [
            item.id,
            item
          ])
        );

        // Merge AI results with Gmail emails
        const analyzedEmails = fetchedEmails.map((email) => {
          const analysis = analysisMap.get(email.id);

          return {
            ...email,
            priority: analysis?.priority || "Normal",
            summary: analysis?.summary || "",
            reason: analysis?.reason || ""
          };
        });

        // Show highest-priority emails first
        const priorityOrder = {
          Urgent: 0,
          Important: 1,
          Normal: 2
        };

        analyzedEmails.sort(
          (a, b) =>
            (priorityOrder[a.priority] ?? 2) -
            (priorityOrder[b.priority] ?? 2)
        );

        setEmails(analyzedEmails);

      } catch (error) {
        console.error("Gmail / AI Analysis Error:", error);

        setAnalysisError(
          "AI analysis failed. Gmail emails are still available."
        );
      } finally {
        setAnalysisLoading(false);
      }
    };

    loadEmails();
  }, []);
  useEffect(() => {
    const checkGmailStatus = async () => {
      try {
        const response = await axios.get(
          "http://127.0.0.1:8000/api/gmail/status"
        );

        setGmailConnected(response.data.connected);
        setGmailError("");
      } catch (error) {
        console.error("Gmail status error:", error);
        setGmailError("Unable to check Gmail connection");
      } finally {
        setGmailLoading(false);
      }
    };

    checkGmailStatus();
  }, []);

  const loadApprovals = async () => {
    try {
      const response = await axios.get("http://127.0.0.1:8000/api/approvals");
      setApprovals(response.data.approvals || []);
      setApprovalError("");
    } catch (error) {
      console.error("Approval history error:", error);
      setApprovalError("Could not load approval history. Check that the backend is running.");
    }
  };


  const loadSentReplies = async () => {
    try {
      setSentLoading(true);
      setSentError("");

      const response = await axios.get(
        "http://127.0.0.1:8000/api/sent-replies"
      );

      setSentReplies(response.data.sent_replies || []);
    } catch (error) {
      console.error("Sent replies error:", error);
      setSentError("Could not load sent replies.");
    } finally {
      setSentLoading(false);
    }
  };

  useEffect(() => {
    loadSentReplies();
  }, []);

  useEffect(() => {
    loadApprovals();
  }, []);
  const handleConnectGmail = async () => {
    try {
      const response = await axios.get(
        "http://127.0.0.1:8000/api/gmail/connect"
      );

      window.location.href = response.data.authorization_url;
    } catch (error) {
      console.error("Gmail connection error:", error);
      setGmailError("Could not start Gmail connection");
    }
  };


  const handleGenerateReply = async () => {
    if (!selectedEmail) return;

    setReplyLoading(true);
    setReplyError("");
    setReplyDraft("");
    setApprovalStatus("");
    setApprovalRecordId(null);
    setSendMessage("");
    setReplySent(false);

    try {
      // Generate AI reply
      const response = await axios.post(
        "http://127.0.0.1:8000/api/generate-reply",
        {
          sender: selectedEmail.sender,
          subject: selectedEmail.subject,
          message: selectedEmail.message,
        }
      );

      const draft = response.data.draft || "";

      if (!draft.trim()) {
        throw new Error("AI generated an empty reply.");
      }

      setReplyDraft(draft);

      // Save generated draft as pending
      const approvalResponse = await axios.post(
        "http://127.0.0.1:8000/api/approvals",
        {
          sender: selectedEmail.sender,
          subject: selectedEmail.subject,
          draft,
          status: "pending",
          recipient_email: selectedEmail.sender_email,
          thread_id: selectedEmail.thread_id,
          original_message_id: selectedEmail.message_id_header
        }
      );

      setApprovalRecordId(approvalResponse.data.id);
      setApprovalStatus("pending");

      await loadApprovals();

    } catch (error) {
      console.error("Reply generation / pending save error:", error);

      setReplyError(
        error.response?.data?.detail ||
        error.message ||
        "Could not generate or save the reply."
      );
    } finally {
      setReplyLoading(false);
    }
  };




  const saveDraftDecision = async (status) => {
    if (!approvalRecordId || !replyDraft.trim()) {
      setReplyError("Generate a reply first.");
      return;
    }

    setApprovalLoading(true);
    setApprovalError("");
    setReplyError("");

    try {
      await axios.put(
        `http://127.0.0.1:8000/api/approvals/${approvalRecordId}`,
        { status }
      );

      setApprovalStatus(status);
      await loadApprovals();

      if (status === "rejected") {
        setReplyDraft("");
      }
    } catch (error) {
      console.error("Updating approval failed:", error);

      setReplyError(
        error.response?.data?.detail ||
        "Could not update approval decision."
      );
    } finally {
      setApprovalLoading(false);
    }
  };


  const handleSendReply = async () => {
    if (!approvalRecordId) {
      setSendMessage("Please approve the draft first.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to send this reply through Gmail?"
    );

    if (!confirmed) return;

    setSendLoading(true);
    setSendMessage("");

    try {
      const response = await axios.post(
        `http://127.0.0.1:8000/api/approvals/${approvalRecordId}/send`
      );

      setSendMessage(response.data.message || "Reply sent successfully.");
      setReplySent(true);
      setApprovalStatus("sent");
      await loadApprovals();
    } catch (error) {
      console.error("Sending reply failed:", error);
      setSendMessage(
        error.response?.data?.detail || "Failed to send reply."
      );
    } finally {
      setSendLoading(false);
    }
  };



  const handleApproveDraft = () => saveDraftDecision("approved");
  const handleRejectDraft = () => saveDraftDecision("rejected");

  return (
    <>

      {selectedEmail && (
        <div
          className="fixed inset-0 z-[100] bg-black/70 flex items-center justify-center p-4"
          onClick={() => setSelectedEmail(null)}
        >
          <div
            className="bg-[#141823] border border-white/10 rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Fixed Header */}
            <div className="shrink-0 flex justify-between items-center px-6 py-4 border-b border-white/10">
              <h2 className="text-xl font-bold">Email Details</h2>

              <button
                onClick={() => {
                  setSelectedEmail(null);
                  setReplyDraft("");
                  setReplyError("");
                  setApprovalStatus("");
                }}
                className="text-slate-400 hover:text-white text-2xl"
                aria-label="Close email details"
              >
                ×
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-6 space-y-4 overscroll-contain">

              <div>
                <p className="text-slate-400 text-sm">From</p>
                <h3 className="text-lg font-semibold break-words">
                  {selectedEmail.sender}
                </h3>
              </div>

              <div>
                <p className="text-slate-400 text-sm">Subject</p>
                <p className="break-words">{selectedEmail.subject}</p>
              </div>

              <div>
                <p className="text-slate-400 text-sm">Message</p>
                <p className="mt-2 leading-7 break-words [overflow-wrap:anywhere]">
                  {selectedEmail.message}
                </p>
              </div>

              <p className="text-slate-500 text-sm">
                {selectedEmail.time}
              </p>

              <div className="border-t border-white/10 pt-5">
                <button
                  onClick={handleGenerateReply}
                  disabled={replyLoading}
                  className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed px-4 py-2.5 rounded-xl text-sm font-medium"
                >
                  <Sparkles size={16} />
                  {replyLoading ? "Generating..." : "Generate Reply"}
                </button>

                {replyError && (
                  <p className="text-red-400 text-sm mt-3">{replyError}</p>
                )}

                {replyDraft && (
                  <div className="mt-5">
                    <label className="block text-sm font-medium mb-2">
                      Reply Draft — review and edit
                    </label>

                    <textarea
                      value={replyDraft}
                      onChange={(event) => setReplyDraft(event.target.value)}
                      rows={7}
                      className="w-full bg-[#0b0d12] border border-white/10 rounded-xl p-3 text-sm leading-6 text-slate-100 outline-none focus:border-violet-500 resize-y"
                      placeholder="Your generated reply will appear here..."
                    />

                    {approvalStatus === "approved" ? (
                      <div className="mt-3">
                        <p className="text-sm text-emerald-400">
                          Draft approved. Review it once more before sending.
                        </p>
                        <button
                          onClick={handleSendReply}
                          disabled={sendLoading || replySent || !approvalRecordId}
                          className="mt-4 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {sendLoading ? "Sending..." : "Send Reply"}
                        </button>
                        {sendMessage && (
                          <p className={`text-sm mt-3 ${replySent ? "text-emerald-400" : "text-red-400"}`}>
                            {sendMessage}
                          </p>
                        )}
                      </div>
                    ) : approvalStatus === "sent" ? (
                      <p className="text-sm text-emerald-400 mt-3">
                        {sendMessage || "Reply sent successfully."}
                      </p>
                    ) : approvalStatus === "rejected" ? (
                      <p className="text-sm text-red-400 mt-3">
                        Draft rejected and cleared.
                      </p>
                    ) : (
                      <>
                        <p className="text-xs text-amber-400 mt-2">
                          Approval required. This draft has not been sent.
                        </p>
                        <div className="flex flex-wrap gap-2 mt-4">
                          <button
                            onClick={handleApproveDraft}
                            disabled={!replyDraft.trim() || approvalLoading}
                            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-sm font-medium"
                          >
                            {approvalLoading ? "Saving..." : "Approve Draft"}
                          </button>
                          <button
                            onClick={handleRejectDraft}
                            disabled={approvalLoading}
                            className="px-4 py-2 rounded-lg bg-red-500/10 disabled:opacity-50 hover:bg-red-500/20 text-red-400 text-sm font-medium border border-red-500/20"
                          >
                            {approvalLoading ? "Saving..." : "Reject Draft"}
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {approvalStatus === "rejected" && (
                  <p className="text-sm text-red-400 mt-3">
                    Draft rejected and saved to approval history.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="h-screen overflow-hidden bg-[#0b0d12] text-slate-100 flex">
        {menuOpen && (
          <div onClick={() => setMenuOpen(false)}
            className="fixed inset-0 bg-black/60 z-40 lg:hidden" />
        )}

        <aside className={`fixed lg:fixed z-50 inset-y-0 left-0 w-64 bg-[#11141c] border-r border-white/5 flex flex-col transition-transform ${menuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
          <div className="h-20 flex items-center justify-between px-6 border-b border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-violet-600 flex items-center justify-center">
                <Zap size={23} />
              </div>
              <div>
                <h1 className="font-bold text-xl tracking-wide">INBOXMATE</h1>
                <p className="text-xs text-slate-500">AI Personal Assistant</p>
              </div>
            </div>
            <button className="lg:hidden" onClick={() => setMenuOpen(false)}><X /></button>
          </div>

          <div className="p-5">
            <p className="text-xs text-slate-500 uppercase tracking-widest mb-4">Workspace</p>
            <div className="space-y-2">
              {navItems.map(item => {
                const Icon = item.icon;
                return (
                  <button key={item.name}
                    onClick={() => { setActive(item.name); setMenuOpen(false); }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition ${active === item.name ? "bg-violet-600/20 text-violet-300 border border-violet-500/20" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}>
                    <Icon size={19} />
                    {item.name}
                    {item.name === "Approvals" && <span className="ml-auto bg-amber-500 text-black text-xs px-2 py-0.5 rounded-full">2</span>}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-auto p-5">
            <div className="bg-[#191d29] rounded-2xl p-4 border border-white/5">
              <div className="flex items-center gap-2 text-sm font-medium">
                <ShieldCheck size={17} className="text-emerald-400" />
                Security Center
              </div>
              <p className="text-xs text-slate-500 mt-2">Your agent is protected with approval controls.</p>
            </div>
            <button onClick={() => setActive("Settings")} className="flex gap-3 items-center text-slate-400 text-sm mt-5 px-3">
              <Settings size={18} /> Settings
            </button>
          </div>
        </aside>

        <main className="flex-1 min-w-0 lg:ml-64 h-screen overflow-y-auto overflow-x-hidden">
          <header className="h-20 border-b border-white/5 flex items-center justify-between px-5 md:px-8">
            <div className="flex items-center gap-4">
              <button className="lg:hidden" onClick={() => setMenuOpen(true)}><Menu /></button>
              <div>
                <h2 className="font-semibold text-lg">{active}</h2>
                <p className="text-xs text-slate-500">Welcome back to your workspace</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-2 bg-[#171b25] px-3 py-2 rounded-lg text-sm border border-white/10">
                <Search size={16} className="text-slate-400" />
                <input
                  type="text"
                  placeholder="Search emails..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent outline-none text-sm text-white w-36 placeholder:text-slate-500"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery("")}>
                    <X size={14} />
                  </button>
                )}
              </div>
              <button className="relative text-slate-400">
                <Bell size={20} />
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-violet-500 rounded-full" />
              </button>
              <div className="w-9 h-9 rounded-full bg-violet-600 flex items-center justify-center font-semibold">M</div>
            </div>
          </header>

          <div className="p-5 md:p-8 max-w-[1500px] mx-auto">

            {active === "Sent Replies" && (
              <section className="bg-[#141823] border border-white/5 rounded-2xl p-6">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h1 className="text-2xl font-bold">Sent Replies</h1>
                    <p className="text-sm text-slate-400 mt-2">
                      Your successfully sent Gmail replies
                    </p>
                  </div>

                  <button
                    onClick={loadSentReplies}
                    disabled={sentLoading}
                    className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-sm"
                  >
                    {sentLoading ? "Loading..." : "Refresh"}
                  </button>
                </div>

                {sentError && (
                  <p className="text-red-400 mb-4">{sentError}</p>
                )}

                {sentLoading ? (
                  <p className="text-slate-400">Loading sent replies...</p>
                ) : sentReplies.length === 0 ? (
                  <p className="text-slate-400">No sent replies yet.</p>
                ) : (
                  <div className="space-y-4">
                    {sentReplies.map((item) => (
                      <div
                        key={item.id}
                        className="bg-[#1a1f2c] border border-white/5 rounded-xl p-4"
                      >
                        <div className="flex justify-between gap-3">
                          <h3 className="font-semibold">{item.subject}</h3>
                          <span className="text-emerald-400 text-xs">
                            Sent ✓
                          </span>
                        </div>

                        <p className="text-sm text-slate-400 mt-2">
                          To: {item.recipient_email || item.sender}
                        </p>

                        <p className="text-sm text-slate-300 mt-3 whitespace-pre-wrap">
                          {item.draft}
                        </p>

                        <p className="text-xs text-slate-500 mt-3">
                          Sent at: {item.sent_at}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {active === "Approvals" && (
              <section className="bg-[#141823] border border-white/5 rounded-2xl p-6">
                <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                  <div>
                    <h1 className="text-2xl font-bold">Approvals</h1>
                    <p className="text-sm text-slate-400 mt-2">
                      Review and manage your AI-generated replies
                    </p>
                  </div>

                  <button
                    onClick={loadApprovals}
                    className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500"
                  >
                    Refresh
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 mb-6">
                  {["pending", "approved", "rejected"].map((status) => (
                    <button
                      key={status}
                      onClick={() => setApprovalFilter(status)}
                      className={`px-4 py-2 rounded-lg text-sm capitalize ${approvalFilter === status
                        ? "bg-violet-600 text-white"
                        : "bg-[#1a2030] text-slate-400 hover:text-white"
                        }`}
                    >
                      {status} ({approvals.filter(a => a.status === status).length})
                    </button>
                  ))}
                </div>

                {approvalError && (
                  <p className="text-red-400 mb-4">{approvalError}</p>
                )}

                <div className="space-y-4">
                  {approvals.filter(a => a.status === approvalFilter).length === 0 ? (
                    <p className="text-slate-400 py-8 text-center">
                      No {approvalFilter} approvals found.
                    </p>
                  ) : (
                    approvals
                      .filter(a => a.status === approvalFilter)
                      .map((item) => (
                        <div
                          key={item.id}
                          className="bg-[#1a1f2c] border border-white/5 rounded-xl p-4"
                        >
                          <div className="flex justify-between gap-3">
                            <h3 className="font-semibold">{item.subject}</h3>
                            <span className="text-xs capitalize text-violet-400">
                              {item.status}
                            </span>
                          </div>

                          <p className="text-sm text-slate-400 mt-2">
                            From: {item.sender}
                          </p>

                          <p className="text-sm text-slate-300 mt-3 whitespace-pre-wrap">
                            {item.draft}
                          </p>

                          {item.status === "pending" && (
                            <div className="flex gap-2 mt-4">
                              <button
                                onClick={async () => {
                                  try {
                                    await axios.put(
                                      `http://127.0.0.1:8000/api/approvals/${item.id}`,
                                      { status: "approved" }
                                    );
                                    await loadApprovals();
                                  } catch (error) {
                                    setApprovalError(
                                      error.response?.data?.detail ||
                                      "Could not approve this draft."
                                    );
                                  }
                                }}
                                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-sm"
                              >
                                Approve
                              </button>

                              <button
                                onClick={async () => {
                                  try {
                                    await axios.put(
                                      `http://127.0.0.1:8000/api/approvals/${item.id}`,
                                      { status: "rejected" }
                                    );
                                    await loadApprovals();
                                  } catch (error) {
                                    setApprovalError(
                                      error.response?.data?.detail ||
                                      "Could not reject this draft."
                                    );
                                  }
                                }}
                                className="px-4 py-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 text-sm"
                              >
                                Reject
                              </button>
                            </div>
                          )}

                          <p className="text-xs text-slate-500 mt-3">
                            Created: {item.created_at}
                          </p>
                        </div>
                      ))
                  )}
                </div>
              </section>
            )}

            {active !== "Sent Replies" && active !== "Approvals" && (
              <>

                <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
                  <div>
                    <h1 className="text-2xl md:text-3xl font-bold">Good day, Mohan 👋</h1>
                    <p className="text-slate-500 mt-2 text-sm">Here's what's happening with your communication today.</p>
                  </div>
                  <button className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 px-4 py-3 rounded-xl text-sm font-medium">
                    <Plus size={18} /> New Task
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-7">
                  {[
                    {
                      label: "Total Emails",
                      value: emails.length,
                      icon: Mail,
                      change: "Fetched from Gmail"
                    },
                    {
                      label: "Priority Emails",
                      value: emails.filter(
                        email =>
                          email.priority === "Urgent" ||
                          email.priority === "Important"
                      ).length,
                      icon: AlertCircle,
                      change: "Urgent + Important"
                    },
                    {
                      label: "Approval Decisions",
                      value: approvals.length,
                      icon: Clock,
                      change: "Saved in approval history"
                    },
                    {
                      label: "Replies Sent",
                      value: sentReplies.length,
                      icon: Send,
                      change: "Successfully sent via Gmail"
                    }
                  ].map((stat) => {
                    const Icon = stat.icon;
                    return (
                      <div key={stat.label} className="bg-[#141823] border border-white/5 rounded-2xl p-5 hover:border-violet-500/30 transition">
                        <div className="flex justify-between">
                          <span className="text-sm text-slate-400">{stat.label}</span>
                          <Icon className="text-violet-400" size={20} />
                        </div>
                        <h3 className="text-3xl font-bold mt-4">{stat.value}</h3>
                        <p className="text-xs text-slate-500 mt-2">{stat.change}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-7">

                  <section className="xl:col-span-2 bg-[#141823] border border-white/5 rounded-2xl p-5 md:p-6">
                    <div className="flex justify-between items-center mb-6">
                      <div>
                        <h3 className="font-semibold text-lg">Smart Inbox</h3>
                        <p className="text-xs text-slate-500 mt-1">
                          {analysisLoading
                            ? "Gemini is analyzing your emails..."
                            : "Your latest Gmail activity · AI analyzed"}
                        </p>

                        {analysisError && (
                          <p className="text-xs text-amber-400 mt-2">
                            {analysisError}
                          </p>
                        )}
                      </div>
                      <button onClick={() => setActive("Smart Inbox")} className="text-violet-400 text-sm flex items-center gap-1">View all <ArrowUpRight size={16} /></button>
                    </div>

                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-2 mb-3">
                        {["All", "Urgent", "Important", "Normal"].map((filter) => (
                          <button
                            key={filter}
                            onClick={() => setPriorityFilter(filter)}
                            className={`px-3 py-1.5 rounded-lg text-sm transition ${priorityFilter === filter
                              ? "bg-violet-600 text-white"
                              : "bg-[#1a1f2c] text-slate-400 hover:text-white"
                              }`}
                          >
                            {filter}
                          </button>
                        ))}
                      </div>
                      {emails
                        .filter((email) => {
                          const query = searchQuery.toLowerCase().trim();

                          const matchesSearch =
                            !query ||
                            email.sender?.toLowerCase().includes(query) ||
                            email.sender_email?.toLowerCase().includes(query) ||
                            email.subject?.toLowerCase().includes(query) ||
                            email.message?.toLowerCase().includes(query);

                          const matchesPriority =
                            priorityFilter === "All" ||
                            email.priority === priorityFilter;

                          return matchesSearch && matchesPriority;

                          return (
                            email.sender?.toLowerCase().includes(query) ||
                            email.sender_email?.toLowerCase().includes(query) ||
                            email.subject?.toLowerCase().includes(query) ||
                            email.message?.toLowerCase().includes(query)
                          );
                        })
                        .map(email => (
                          <div
                            key={email.id}
                            onClick={() => {
                              setSelectedEmail(email);
                              setReplyDraft("");
                              setReplyError("");
                            }}
                            className="flex gap-3 items-start p-4 rounded-xl cursor-pointer bg-[#1a1f2c] hover:bg-[#202638] transition"
                          >
                            <div className="w-10 h-10 shrink-0 rounded-full bg-violet-500/20 text-violet-300 flex items-center justify-center text-xs font-bold">{email.sender.split(" ").map(word => word[0]).join("")}</div>
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap justify-between gap-2">
                                <h4 className="text-sm font-semibold">{email.sender}</h4>
                                <span className="text-xs text-slate-500">{email.time}</span>
                              </div>
                              <p className="text-sm mt-1">{email.subject}</p>
                              <p className="text-xs text-slate-500 mt-1 truncate">
                                {email.message}
                              </p>

                              {email.summary && (
                                <p className="text-xs text-violet-300 mt-2">
                                  AI Summary: {email.summary}
                                </p>
                              )}

                              <div className="flex flex-wrap items-center gap-2 mt-3">
                                <span
                                  className={`inline-block text-xs px-2 py-1 rounded-md ${email.priority === "Urgent"
                                    ? "bg-red-500/10 text-red-400"
                                    : email.priority === "Important"
                                      ? "bg-amber-500/10 text-amber-400"
                                      : "bg-blue-500/10 text-blue-400"
                                    }`}
                                >
                                  {email.priority || "Normal"}
                                </span>
                              </div>

                              {email.reason && (
                                <p className="text-[11px] text-slate-500 mt-2">
                                  AI Reason: {email.reason}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                    </div>
                  </section>

                  <section className="bg-[#141823] border border-white/5 rounded-2xl p-5 md:p-6">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-semibold text-lg">AI Agent</h3>
                        <p className="text-xs text-slate-500 mt-1">Autonomous assistant status</p>
                      </div>
                      <Sparkles className="text-violet-400" />
                    </div>

                    <div className="mt-7 text-center bg-[#1a1f2c] rounded-2xl p-6">
                      <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center ${agentActive ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"}`}>
                        <Bot size={34} />
                      </div>
                      <h3 className="font-semibold mt-4">{agentActive ? "Agent Ready" : "Agent Paused"}</h3>
                      <p className="text-xs text-slate-500 mt-2">{agentActive ? "Waiting for tasks and instructions" : "Execution is paused"}</p>
                      <button onClick={() => setAgentActive(!agentActive)} className={`mt-5 w-full py-3 rounded-xl text-sm font-semibold ${agentActive ? "bg-red-500/10 text-red-400 border border-red-500/20" : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"}`}>
                        {agentActive ? "Pause Agent" : "Resume Agent"}
                      </button>
                    </div>

                    <div className="mt-5 space-y-3 text-sm">

                      <div className="flex justify-between items-center">
                        <span className="text-slate-500">Gmail</span>

                        {gmailLoading ? (
                          <span className="text-slate-400">Checking...</span>
                        ) : gmailConnected ? (
                          <span className="text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 size={14} />
                            Connected
                          </span>
                        ) : (
                          <span className="text-amber-400">Not connected</span>
                        )}
                      </div>

                      {!gmailLoading && !gmailConnected && (
                        <button
                          onClick={handleConnectGmail}
                          className="w-full py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-medium"
                        >
                          Connect Gmail
                        </button>
                      )}

                      {gmailError && (
                        <p className="text-xs text-red-400">{gmailError}</p>
                      )}

                      <div className="flex justify-between">
                        <span className="text-slate-500">Calendar</span>
                        <span className="text-amber-400">Not connected</span>
                      </div>

                      <div className="flex justify-between">
                        <span className="text-slate-500">AI Engine</span>
                        <span className="text-emerald-400">Gemini Connected</span>
                      </div>

                    </div>
                  </section>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <section className="bg-[#141823] border border-white/5 rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-5">
                      <h3 className="font-semibold">Approval History</h3>
                      <button
                        onClick={loadApprovals}
                        className="text-xs text-violet-400 hover:text-violet-300"
                      >
                        Refresh
                      </button>
                    </div>
                    {approvalError && (
                      <p className="text-sm text-red-400 mb-3">{approvalError}</p>
                    )}
                    {approvals.length === 0 ? (
                      <p className="text-sm text-slate-500">No approval decisions saved yet.</p>
                    ) : (
                      <div className="space-y-3 max-h-72 overflow-y-auto">
                        {approvals.map((item) => (
                          <div key={item.id} className="p-3 bg-[#1a1f2c] rounded-xl">
                            <div className="flex items-center justify-between gap-3">
                              <p className="text-sm font-medium">{item.subject}</p>
                              <span className={`text-xs capitalize ${item.status === "approved" ? "text-emerald-400" : "text-red-400"}`}>
                                {item.status}
                              </span>
                            </div>
                            <p className="text-xs text-slate-400 mt-1">To: {item.sender}</p>
                            <p className="text-xs text-slate-500 mt-2 line-clamp-2">{item.draft}</p>
                            <p className="text-[11px] text-slate-600 mt-2">{item.created_at}</p>
                          </div>
                        ))}
                      </div>
                    )}
                    <p className="text-xs text-slate-500 mt-3">Saved in SQLite. Approved drafts have not been emailed.</p>
                  </section>

                  <section className="bg-[#141823] border border-white/5 rounded-2xl p-5">
                    <div className="flex justify-between items-center mb-5">
                      <h3 className="font-semibold">Recent Activity</h3>
                      <Activity size={18} className="text-violet-400" />
                    </div>
                    {[
                      ["Email priority detected", "John Davidson · Urgent", "10:42 AM"],
                      ["Reply draft generated", "Project review meeting", "10:35 AM"],
                      ["Calendar checked", "Availability lookup", "09:50 AM"]
                    ].map((item, i) => (
                      <div key={i} className="flex gap-3 py-3 border-b border-white/5 last:border-0">
                        <CheckCircle2 className="text-emerald-400 shrink-0" size={18} />
                        <div className="flex-1">
                          <p className="text-sm">{item[0]}</p>
                          <p className="text-xs text-slate-500 mt-1">{item[1]}</p>
                        </div>
                        <span className="text-xs text-slate-500">{item[2]}</span>
                      </div>
                    ))}
                  </section>
                </div>

                <footer className="text-center text-xs text-slate-600 py-8">
                  INBOXMATE · Autonomous AI Personal Communication Agent · Prototype
                </footer>
              </>
            )}
          </div>
        </main>
      </div>
    </>
  );
}

export default App;
