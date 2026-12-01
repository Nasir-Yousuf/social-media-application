import React, { useState, useEffect, useRef } from 'react';
import { HelpCircle, Code2, Sparkles, X, AtSign, Share2 } from 'lucide-react';
import Modal from '../../../components/common/Modal';
import Button from '../../../components/common/Button';
import api from '../../../api/client';
import { useNotifications } from '../../../context/NotificationContext';
import { useAuth } from '../../../context/AuthContext';
import { useMentionAutocomplete, MentionDropdown } from '../../../components/common/MentionAutocomplete';

export const AskQuestionModal = ({
  isOpen,
  onClose,
  initialLesson,
  onQuestionCreated,
}) => {
  const { user } = useAuth();
  const { showToast } = useNotifications();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [track, setTrack] = useState('general');
  const [tags, setTags] = useState(['Beginner']);
  const [tagInput, setTagInput] = useState('');
  const [includeCode, setIncludeCode] = useState(false);
  const [postToFeed, setPostToFeed] = useState(true);
  const [askAiMentor, setAskAiMentor] = useState(true);
  const [codeTab, setCodeTab] = useState('html');
  const [codeSnippet, setCodeSnippet] = useState({
    html: '',
    css: '',
    javascript: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const descriptionRef = useRef(null);

  // Mention autocomplete attached to description textarea
  const {
    mentionActive,
    filteredUsers,
    selectedIndex,
    insertMention,
    handleKeyDown: handleMentionKeyDown,
    closeMention,
  } = useMentionAutocomplete(description, setDescription, descriptionRef);

  // Synchronize / reset form state whenever modal is opened
  useEffect(() => {
    if (isOpen) {
      if (initialLesson) {
        const lessonTitle = initialLesson.title?.en || initialLesson.title || initialLesson.track || '';
        setTitle(`Question regarding ${lessonTitle}`);
        setTrack(initialLesson.track || 'general');
        setTags(initialLesson.track ? [initialLesson.track, 'Beginner'] : ['Beginner']);

        const starter = initialLesson.starterCode || {};
        const hasCode = Boolean(starter.html || starter.css || starter.javascript);
        setCodeSnippet({
          html: starter.html || '',
          css: starter.css || '',
          javascript: starter.javascript || '',
        });
        setIncludeCode(hasCode);
        setCodeTab(starter.javascript ? 'javascript' : starter.css ? 'css' : 'html');
      } else {
        setTitle('');
        setDescription('');
        setTrack('general');
        setTags(['Beginner']);
        setIncludeCode(false);
        setCodeSnippet({ html: '', css: '', javascript: '' });
      }
      setPostToFeed(true);
      setTagInput('');
    } else {
      closeMention();
    }
  }, [isOpen, initialLesson]);

  const handleAddTag = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = tagInput.trim().replace(/^#/, '');
      if (val && !tags.includes(val) && tags.length < 5) {
        setTags([...tags, val]);
        setTagInput('');
      }
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleTriggerMention = () => {
    if (!descriptionRef.current) return;
    const input = descriptionRef.current;
    const cursorPos = input.selectionStart || description.length;
    const before = description.slice(0, cursorPos);
    const after = description.slice(cursorPos);
    const needsSpace = before.length > 0 && !before.endsWith(' ');
    const newText = `${before}${needsSpace ? ' ' : ''}@${after}`;
    setDescription(newText);
    setTimeout(() => {
      input.focus();
      const nextPos = cursorPos + (needsSpace ? 2 : 1);
      input.setSelectionRange(nextPos, nextPos);
    }, 10);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      showToast('Please sign in to post questions to the community', 'info');
      return;
    }
    if (!title.trim() || !description.trim()) {
      showToast('Please provide a question title and description', 'error');
      return;
    }

    setSubmitting(true);
    const storedLang = localStorage.getItem('clearfeed_learning_lang') || 'both';
    const langPref = storedLang === 'bn' ? 'bangla' : storedLang === 'en' ? 'english' : 'both';

    const payload = {
      title: title.trim(),
      description: description.trim(),
      track,
      tags,
      lessonId: initialLesson?.id || '',
      codeSnippet: includeCode ? codeSnippet : undefined,
      postToFeed,
      askAi: askAiMentor,
      languagePref: langPref,
    };

    try {
      let createdQuestion = null;
      try {
        const res = await api.post('/learning/questions', payload);
        createdQuestion = res.data.question;
      } catch (err1) {
        if (err1.response?.status === 404) {
          try {
            const res = await api.post('/learning/question', payload);
            createdQuestion = res.data.question;
          } catch (err2) {
            // Robust fail-safe fallback: mirror question to main posts API (/api/posts)
            const postContent = `❓ **Question:** ${title.trim()}\n\n${description.trim()}`;
            const postPayload = {
              content: postContent,
              tags: tags.map((t) => t.replace(/^#/, '')),
              visibility: 'public',
            };
            if (includeCode && (codeSnippet.html || codeSnippet.css || codeSnippet.javascript)) {
              const files = [];
              if (codeSnippet.html) files.push({ name: 'index.html', language: 'html', code: codeSnippet.html });
              if (codeSnippet.css) files.push({ name: 'styles.css', language: 'css', code: codeSnippet.css });
              if (codeSnippet.javascript) files.push({ name: 'script.js', language: 'javascript', code: codeSnippet.javascript });
              if (files.length > 0) {
                postPayload.codeSnippet = { title: title.trim(), files, code: files[0].code, language: files[0].language };
              }
            }
            const postRes = await api.post('/posts', postPayload);
            createdQuestion = {
              _id: postRes.data.post?._id || Date.now().toString(),
              title: title.trim(),
              description: description.trim(),
              track,
              tags,
              author: postRes.data.post?.author || user || { name: 'Guest User', username: 'guest' },
              answersCount: 0,
              upvotesCount: 0,
              createdAt: new Date().toISOString(),
            };
          }
        } else {
          throw err1;
        }
      }

      showToast('Question posted to community!', 'success');
      if (onQuestionCreated) {
        onQuestionCreated(createdQuestion);
      }
      onClose();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to post question. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Ask the Community / প্রশ্ন করুন" maxWidth="max-w-xl">
      <form onSubmit={handleSubmit} className="space-y-4 font-sans text-xs sm:text-sm">
        {/* Title */}
        <div>
          <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
            Question Title / প্রশ্ন শিরোনাম <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Why is my heading or flex layout not centering?"
            maxLength={150}
            required
            className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#121519] text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
          />
        </div>

        {/* Track Selection */}
        <div>
          <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
            Topic Track
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
            {[
              { id: 'computer-basics', label: 'CS Basics' },
              { id: 'html', label: 'HTML' },
              { id: 'css', label: 'CSS' },
              { id: 'javascript', label: 'JS' },
              { id: 'bootstrap', label: 'Bootstrap' },
              { id: 'ai', label: 'AI Academy' },
              { id: 'general', label: 'General' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTrack(t.id)}
                className={`py-1.5 px-2 rounded-xl text-xs font-bold uppercase transition-all cursor-pointer ${
                  track === t.id
                    ? 'bg-sky-500 text-white shadow-xs ring-1 ring-sky-500/30'
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Description + Mention Autocomplete */}
        <div className="relative">
          <div className="flex items-center justify-between mb-1">
            <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300">
              Explain clearly what you tried and where you are stuck <span className="text-rose-500">*</span>
            </label>
            <button
              type="button"
              onClick={handleTriggerMention}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
              title="Mention a member, @everyone, or @followers"
            >
              <AtSign className="w-3 h-3" />
              <span>Mention (@)</span>
            </button>
          </div>

          <textarea
            ref={descriptionRef}
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onKeyDown={(e) => {
              if (mentionActive && handleMentionKeyDown(e)) {
                // handled by mention dropdown
              }
            }}
            placeholder="Explain what happened. Tip: type @ to mention someone, @everyone or @followers..."
            maxLength={3000}
            required
            className="w-full p-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#121519] text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 resize-none font-sans"
          />

          {/* Floating Mention Autocomplete Dropdown */}
          {mentionActive && (
            <div className="absolute left-0 bottom-full mb-1 z-50">
              <MentionDropdown
                users={filteredUsers}
                selectedIndex={selectedIndex}
                onSelect={insertMention}
              />
            </div>
          )}
        </div>

        {/* Include Code Snippet Toggle */}
        <div className="pt-1">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeCode}
              onChange={(e) => setIncludeCode(e.target.checked)}
              className="rounded text-sky-500 focus:ring-sky-500"
            />
            <span className="text-xs font-bold text-neutral-700 dark:text-neutral-300">
              Attach code snippet for helpers to review
            </span>
          </label>

          {includeCode && (
            <div className="mt-2.5 p-3 rounded-xl bg-neutral-50 dark:bg-neutral-900/80 border border-neutral-200 dark:border-neutral-800 animate-fade-in space-y-2">
              <div className="flex items-center gap-1 border-b border-neutral-200 dark:border-neutral-800 pb-1.5">
                {[
                  { id: 'html', label: 'HTML' },
                  { id: 'css', label: 'CSS' },
                  { id: 'javascript', label: 'JavaScript' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCodeTab(tab.id)}
                    className={`px-3 py-1 text-xs font-bold rounded-lg cursor-pointer transition-colors ${
                      codeTab === tab.id
                        ? 'bg-sky-500 text-white'
                        : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {codeTab === 'html' && (
                <div>
                  <textarea
                    rows={4}
                    value={codeSnippet.html}
                    onChange={(e) => setCodeSnippet({ ...codeSnippet, html: e.target.value })}
                    placeholder="<!-- Paste your HTML here -->"
                    className="w-full p-2 font-mono text-xs rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-black text-neutral-900 dark:text-neutral-100 focus:outline-none"
                  />
                </div>
              )}

              {codeTab === 'css' && (
                <div>
                  <textarea
                    rows={4}
                    value={codeSnippet.css}
                    onChange={(e) => setCodeSnippet({ ...codeSnippet, css: e.target.value })}
                    placeholder="/* Paste your CSS here */"
                    className="w-full p-2 font-mono text-xs rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-black text-neutral-900 dark:text-neutral-100 focus:outline-none"
                  />
                </div>
              )}

              {codeTab === 'javascript' && (
                <div>
                  <textarea
                    rows={4}
                    value={codeSnippet.javascript}
                    onChange={(e) => setCodeSnippet({ ...codeSnippet, javascript: e.target.value })}
                    placeholder="// Paste your JavaScript here"
                    className="w-full p-2 font-mono text-xs rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-black text-neutral-900 dark:text-neutral-100 focus:outline-none"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Tags */}
        <div>
          <label className="block text-xs font-bold text-neutral-700 dark:text-neutral-300 mb-1">
            Tags (press Enter to add)
          </label>
          <div className="flex items-center gap-1.5 flex-wrap mb-1.5">
            {tags.map((t) => (
              <span
                key={t}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-neutral-200 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200"
              >
                #{t}
                <button
                  type="button"
                  onClick={() => handleRemoveTag(t)}
                  className="hover:text-rose-500 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleAddTag}
            placeholder="e.g. flexbox, headings..."
            className="w-full px-3 py-1.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#121519] text-neutral-900 dark:text-neutral-100 text-xs focus:outline-none"
          />
        </div>

        {/* Post to Feed Option */}
        <div className="pt-1">
          <label className="flex items-start gap-2.5 p-3 rounded-xl border border-sky-500/20 bg-sky-50/50 dark:bg-sky-500/10 cursor-pointer select-none transition-colors hover:border-sky-500/40">
            <input
              type="checkbox"
              checked={postToFeed}
              onChange={(e) => setPostToFeed(e.target.checked)}
              className="mt-0.5 rounded text-sky-500 focus:ring-sky-500 cursor-pointer"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 font-bold text-xs text-sky-700 dark:text-sky-300">
                <Share2 className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                <span>Also post to main social feed / সোশ্যাল ফিডে শেয়ার করুন</span>
              </div>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5 leading-relaxed">
                Posts your question to the main timeline so followers can see, mention users, and help you faster.
              </p>
            </div>
          </label>
        </div>

        {/* Ask AI Mentor Option */}
        <div className="pt-1">
          <label className="flex items-start gap-2.5 p-3 rounded-xl border border-purple-500/25 bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-sky-500/10 cursor-pointer select-none transition-colors hover:border-purple-500/40">
            <input
              type="checkbox"
              checked={askAiMentor}
              onChange={(e) => setAskAiMentor(e.target.checked)}
              className="mt-0.5 rounded text-purple-600 focus:ring-purple-500 cursor-pointer"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 font-bold text-xs text-purple-700 dark:text-purple-300">
                <Sparkles className="w-3.5 h-3.5 text-purple-500 shrink-0 animate-pulse" />
                <span>Ask Clearfeed AI Mentor to reply / এআই সহপাঠীর সাহায্য চান</span>
              </div>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5 leading-relaxed">
                Clearfeed AI will automatically generate a kind, detailed explanation with code examples in your selected language.
              </p>
            </div>
          </label>
        </div>

        {/* Submit Buttons */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-200 dark:border-neutral-800">
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" disabled={submitting}>
            {submitting ? 'Posting...' : 'Post Question'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default AskQuestionModal;
