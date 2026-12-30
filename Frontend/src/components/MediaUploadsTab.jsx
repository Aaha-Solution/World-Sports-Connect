import { useState, useEffect, useRef } from 'react';
import {
  Upload,
  Image as ImageIcon,
  Film,
  Trash2,
  Eye,
  X,
  Search,
  CheckCircle2,
  UserCircle2,
} from 'lucide-react';
import { uploadMedia, deleteMedia, getMediaBaseUrl } from '../api/mediaApi';
import Pagination from './Pagination';
import { formatDisplayDate } from '../utils/dateFormat';

function formatFileSize(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function MediaUploadsTab({
  players = [],
  records = [],
  loading,
  onRefresh,
}) {
  const imageInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const [selectedPlayerId, setSelectedPlayerId] = useState('');
  const [selectedCampaignKey, setSelectedCampaignKey] = useState('');

  // Single profile image
  const [imageFile, setImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState('');

  // Multiple videos
  const [videoTitle, setVideoTitle] = useState('');
  const [videoFiles, setVideoFiles] = useState([]);
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [filterType, setFilterType] = useState('all');
  const [search, setSearch] = useState('');
  const [viewingItem, setViewingItem] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const baseUrl = getMediaBaseUrl();

  const selectedPlayer = players.find((p) => p.id === selectedPlayerId) || null;
  const playerCampaigns = selectedPlayer
    ? Array.isArray(selectedPlayer.campaignHistory) && selectedPlayer.campaignHistory.length > 0
      ? selectedPlayer.campaignHistory.map((h) => ({
          campaignCountry: h.campaignCountry || null,
          campaignDate: h.campaignDate || null,
          key: `${h.campaignCountry || ''}__${h.campaignDate || ''}`,
        }))
      : selectedPlayer.campaignCountry || selectedPlayer.campaignDate
      ? [
          {
            campaignCountry: selectedPlayer.campaignCountry || null,
            campaignDate: selectedPlayer.campaignDate || null,
            key: `${selectedPlayer.campaignCountry || ''}__${selectedPlayer.campaignDate || ''}`,
          },
        ]
      : []
    : [];

  const selectedCampaign =
    playerCampaigns.find((c) => c.key === selectedCampaignKey) || playerCampaigns[0] || null;

  const existingProfileImage = selectedPlayerId
    ? records.find((r) => r.playerId === selectedPlayerId && r.mediaType === 'image') || null
    : null;

  const existingVideoCount = selectedPlayerId
    ? records.filter((r) => r.playerId === selectedPlayerId && r.mediaType === 'video').length
    : 0;

  useEffect(() => {
    if (!selectedPlayer) {
      setSelectedCampaignKey('');
      return;
    }
    const valid = playerCampaigns.some((c) => c.key === selectedCampaignKey);
    if (!valid) {
      setSelectedCampaignKey(playerCampaigns[0]?.key || '');
    }
  }, [selectedPlayerId, playerCampaigns.length]);

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    };
  }, [imagePreviewUrl]);

  const handleImageChange = (e) => {
    const picked = e.target.files?.[0] || null;
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    setImageFile(picked);
    setImagePreviewUrl(picked ? URL.createObjectURL(picked) : '');
    setError('');
  };

  const handleVideosChange = (e) => {
    const picked = Array.from(e.target.files || []);
    setVideoFiles(picked);
    setError('');
  };

  const handleRemoveSelectedVideo = (index) => {
    setVideoFiles((prev) => prev.filter((_, idx) => idx !== index));
    if (videoInputRef.current && videoFiles.length <= 1) {
      videoInputRef.current.value = '';
    }
  };

  const hasPendingUploads = Boolean(imageFile) || videoFiles.length > 0;

  const handleOpenConfirm = () => {
    setError('');
    setSuccess('');
    if (!selectedPlayerId) {
      setError('Please select a player candidate first.');
      return;
    }
    if (!hasPendingUploads) {
      setError('Please select a profile image or at least one video to save.');
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmSave = async () => {
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const savedMessages = [];

      if (imageFile) {
        const imgData = new FormData();
        imgData.append('playerId', selectedPlayerId);
        imgData.append('title', 'Profile Image');
        if (selectedCampaign?.campaignCountry) {
          imgData.append('campaignCountry', selectedCampaign.campaignCountry);
        }
        if (selectedCampaign?.campaignDate) {
          imgData.append('campaignDate', selectedCampaign.campaignDate);
        }
        imgData.append('file', imageFile);
        await uploadMedia(imgData);
        savedMessages.push(existingProfileImage ? 'profile image replaced' : 'profile image uploaded');
      }

      if (videoFiles.length > 0) {
        const vidData = new FormData();
        vidData.append('playerId', selectedPlayerId);
        if (videoTitle.trim()) {
          vidData.append('title', videoTitle.trim());
        }
        if (selectedCampaign?.campaignCountry) {
          vidData.append('campaignCountry', selectedCampaign.campaignCountry);
        }
        if (selectedCampaign?.campaignDate) {
          vidData.append('campaignDate', selectedCampaign.campaignDate);
        }
        videoFiles.forEach((f) => {
          vidData.append('files', f);
        });
        const res = await uploadMedia(vidData);
        const count = res.records?.length || videoFiles.length;
        savedMessages.push(`${count} video${count > 1 ? 's' : ''} uploaded`);
      }

      setSuccess(
        `Saved for ${selectedPlayer?.surnameFirstNameDobKey || 'player'}: ${savedMessages.join(' & ')}.`
      );
      if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
      setImageFile(null);
      setImagePreviewUrl('');
      setVideoTitle('');
      setVideoFiles([]);
      if (imageInputRef.current) imageInputRef.current.value = '';
      if (videoInputRef.current) videoInputRef.current.value = '';
      setConfirmOpen(false);
      onRefresh();
    } catch (err) {
      setConfirmOpen(false);
      setError(err.response?.data?.message || 'Failed to save media.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    setError('');
    setSuccess('');
    try {
      await deleteMedia(item.id);
      setSuccess(`Deleted "${item.title || item.fileName}".`);
      if (viewingItem?.id === item.id) setViewingItem(null);
      onRefresh();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete media.');
    }
  };

  const filtered = records.filter((r) => {
    if (filterType !== 'all' && r.mediaType !== filterType) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      r.surnameFirstNameDobKey?.toLowerCase().includes(q) ||
      r.idNo?.toLowerCase().includes(q) ||
      r.title?.toLowerCase().includes(q) ||
      r.fileName?.toLowerCase().includes(q) ||
      r.campaignCountry?.toLowerCase().includes(q)
    );
  });

  const safePage = Math.min(page, Math.max(1, Math.ceil(filtered.length / pageSize)));
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="space-y-6">
      {/* Player & Campaign Selection */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-5 sm:p-6 space-y-5">
        <div className="pb-3 border-b border-slate-200/80">
          <h2 className="text-lg font-bold text-slate-950">Image &amp; Video Uploads</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Each player can have <span className="font-semibold text-slate-700">1 profile image</span> (uploading a new one replaces it) and <span className="font-semibold text-slate-700">multiple videos</span>.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#F8FAF9] border border-slate-200/70 rounded-2xl p-3.5">
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Candidate (Player)
            </label>
            <select
              value={selectedPlayerId}
              onChange={(e) => {
                const nextId = e.target.value;
                setSelectedPlayerId(nextId);
                if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
                setImageFile(null);
                setImagePreviewUrl('');
                setVideoTitle('');
                setVideoFiles([]);
                if (imageInputRef.current) imageInputRef.current.value = '';
                if (videoInputRef.current) videoInputRef.current.value = '';
                setError('');
                setSuccess('');
              }}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B6B46]/25 focus:border-[#0B6B46]"
            >
              <option value="">Select a player...</option>
              {players.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.surnameFirstNameDobKey} ({p.idNo})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Campaign Country
            </label>
            <select
              disabled={!selectedPlayer || playerCampaigns.length === 0}
              value={selectedCampaign?.key || ''}
              onChange={(e) => setSelectedCampaignKey(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white disabled:bg-slate-100 disabled:text-slate-400 border border-slate-200 rounded-xl font-medium text-[#0B6B46] focus:outline-none focus:ring-2 focus:ring-[#0B6B46]/25 focus:border-[#0B6B46]"
            >
              {playerCampaigns.length === 0 ? (
                <option value="">Select player first</option>
              ) : (
                playerCampaigns.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.campaignCountry || '—'} · {formatDisplayDate(c.campaignDate)}
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-medium text-[#0B6B46] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* Two Cards: Single Profile Image | Multiple Videos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Profile Image (Only One) */}
          <div
            className={`border border-emerald-200 bg-emerald-50/40 rounded-2xl p-4 flex flex-col justify-between gap-4 transition-opacity ${
              !selectedPlayerId ? 'opacity-60' : ''
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-[#0B6B46]" />
                  <h3 className="text-sm font-bold text-slate-900">Profile Image</h3>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-emerald-100 text-[#0B6B46]">
                  Only 1 Allowed
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="relative w-20 h-20 rounded-2xl overflow-hidden bg-white border border-emerald-200 flex items-center justify-center shrink-0">
                  {imagePreviewUrl ? (
                    <img
                      src={imagePreviewUrl}
                      alt="New profile preview"
                      className="w-full h-full object-cover"
                    />
                  ) : existingProfileImage ? (
                    <img
                      src={`${baseUrl}${existingProfileImage.fileUrl}`}
                      alt="Current profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <UserCircle2 className="w-10 h-10 text-emerald-300" />
                  )}

                  {imagePreviewUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        URL.revokeObjectURL(imagePreviewUrl);
                        setImageFile(null);
                        setImagePreviewUrl('');
                        if (imageInputRef.current) imageInputRef.current.value = '';
                      }}
                      title="Remove selected image"
                      aria-label="Remove selected image"
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center shadow-sm cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <p className="text-xs text-slate-600">
                    {!selectedPlayerId
                      ? 'Select a player first to enable profile image upload.'
                      : imagePreviewUrl
                      ? `Ready to ${existingProfileImage ? 'replace' : 'upload'}: ${imageFile?.name}`
                      : existingProfileImage
                      ? 'Current profile image is saved. Choosing a new image will replace it.'
                      : 'Upload a single profile photo (JPG, PNG, WebP).'}
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      ref={imageInputRef}
                      type="file"
                      accept="image/*"
                      disabled={!selectedPlayerId}
                      onChange={handleImageChange}
                      className="flex-1 min-w-0 text-xs text-slate-600 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#0C5F42] file:text-white hover:file:bg-[#094D35] disabled:file:bg-slate-400 disabled:bg-slate-100 disabled:cursor-not-allowed border border-emerald-200 rounded-xl bg-white p-1 cursor-pointer"
                    />
                    {imagePreviewUrl ? (
                      <button
                        type="button"
                        onClick={() => {
                          URL.revokeObjectURL(imagePreviewUrl);
                          setImageFile(null);
                          setImagePreviewUrl('');
                          if (imageInputRef.current) imageInputRef.current.value = '';
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-semibold rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    ) : existingProfileImage ? (
                      <button
                        type="button"
                        onClick={() => handleDelete(existingProfileImage)}
                        className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-semibold rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Highlight Videos (Multiple Allowed) */}
          <div
            className={`border border-indigo-200 bg-indigo-50/40 rounded-2xl p-4 flex flex-col justify-between gap-4 transition-opacity ${
              !selectedPlayerId ? 'opacity-60' : ''
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Film className="w-4 h-4 text-indigo-700" />
                  <h3 className="text-sm font-bold text-slate-900">Player Videos</h3>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                  Multiple Allowed{selectedPlayerId ? ` · ${existingVideoCount} Saved` : ''}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                <input
                  type="text"
                  disabled={!selectedPlayerId}
                  value={videoTitle}
                  onChange={(e) => setVideoTitle(e.target.value)}
                  placeholder={
                    selectedPlayerId
                      ? 'Optional label prefix (e.g. Sprint Clip, Match Reel...)'
                      : 'Select a player first...'
                  }
                  className="w-full px-3 py-2 text-xs bg-white disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed border border-indigo-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-500"
                />

                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/*"
                  multiple
                  disabled={!selectedPlayerId}
                  onChange={handleVideosChange}
                  className="w-full text-xs text-slate-600 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-700 disabled:file:bg-slate-400 disabled:bg-slate-100 disabled:cursor-not-allowed border border-indigo-200 rounded-xl bg-white p-1 cursor-pointer"
                />
              </div>

              {videoFiles.length > 0 && (
                <div className="max-h-24 overflow-y-auto space-y-1 pr-1">
                  {videoFiles.map((f, idx) => (
                    <div
                      key={`${f.name}-${idx}`}
                      className="flex items-center justify-between gap-2 bg-white border border-indigo-100 rounded-lg px-2.5 py-1 text-[11px]"
                    >
                      <span className="truncate font-medium text-slate-800">
                        {f.name} <span className="text-slate-400">({formatFileSize(f.size)})</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSelectedVideo(idx)}
                        className="text-rose-500 hover:text-rose-700 cursor-pointer shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <span className="text-[11px] text-slate-500">
              MP4, WebM, MOV (max 100 MB each)
            </span>
          </div>
        </div>

        {/* Unified Save Button */}
        <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-xs text-slate-500">
            {hasPendingUploads
              ? [
                  imageFile ? '1 profile image selected' : null,
                  videoFiles.length > 0
                    ? `${videoFiles.length} video${videoFiles.length > 1 ? 's' : ''} selected`
                    : null,
                ]
                  .filter(Boolean)
                  .join(' · ')
              : 'Select a profile image and/or videos, then click Save.'}
          </span>

          <button
            type="button"
            disabled={saving || !selectedPlayerId || !hasPendingUploads}
            onClick={handleOpenConfirm}
            className="inline-flex items-center justify-center gap-2 bg-[#0C5F42] hover:bg-[#094D35] disabled:opacity-60 text-white text-sm font-semibold px-6 py-2.5 rounded-xl shadow-sm transition-colors cursor-pointer disabled:cursor-not-allowed self-end sm:self-auto"
          >
            <Upload className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save'}</span>
          </button>
        </div>
      </div>

      {/* Uploaded Media List */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-base font-bold text-slate-950">Uploaded Media</h2>
            <span className="text-xs font-semibold text-[#0B6B46] bg-emerald-50 px-2.5 py-1 rounded-full">
              {filtered.length} Files
            </span>

            <div className="inline-flex items-center rounded-xl bg-slate-100 p-1 text-xs font-semibold">
              {['all', 'image', 'video'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setFilterType(t);
                    setPage(1);
                  }}
                  className={`px-3 py-1 rounded-lg capitalize cursor-pointer transition-colors ${
                    filterType === t
                      ? 'bg-white text-[#0B6B46] shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t === 'all' ? 'All' : t === 'image' ? 'Profile Images' : 'Videos'}
                </button>
              ))}
            </div>
          </div>

          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search player, ID, title..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0B6B46]/25 focus:border-[#0B6B46]"
            />
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading uploaded media...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No images or videos uploaded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-black">
                  <th className="px-4 py-3 whitespace-nowrap">Preview</th>
                  <th className="px-4 py-3 whitespace-nowrap">ID No.</th>
                  <th className="px-4 py-3 whitespace-nowrap">Candidate</th>
                  <th className="px-4 py-3 whitespace-nowrap">Title</th>
                  <th className="px-4 py-3 whitespace-nowrap">Type</th>
                  <th className="px-4 py-3 whitespace-nowrap">Campaign</th>
                  <th className="px-4 py-3 whitespace-nowrap">Size</th>
                  <th className="px-4 py-3 whitespace-nowrap text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {paginated.map((item) => {
                  const url = `${baseUrl}${item.fileUrl}`;
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-4 py-2.5">
                        <button
                          type="button"
                          onClick={() => setViewingItem(item)}
                          className="w-16 h-11 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center cursor-pointer"
                        >
                          {item.mediaType === 'video' ? (
                            <div className="w-full h-full bg-slate-900 flex items-center justify-center text-white">
                              <Film className="w-4 h-4" />
                            </div>
                          ) : (
                            <img
                              src={url}
                              alt={item.title || item.fileName}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </button>
                      </td>
                      <td className="px-4 py-2.5 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                        {item.idNo}
                      </td>
                      <td className="px-4 py-2.5 font-semibold text-slate-900 whitespace-nowrap">
                        {item.surnameFirstNameDobKey}
                      </td>
                      <td className="px-4 py-2.5 max-w-[180px] truncate">{item.title || item.fileName}</td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        {item.mediaType === 'video' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 font-semibold">
                            <Film className="w-3 h-3" /> Video
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-[#0B6B46] border border-emerald-200 font-semibold">
                            <ImageIcon className="w-3 h-3" /> Profile Image
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        {item.campaignCountry || '—'} · {formatDisplayDate(item.campaignDate)}
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">{formatFileSize(item.fileSize)}</td>
                      <td className="px-4 py-2.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewingItem(item)}
                            title="Preview"
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 hover:bg-[#0C5F42] text-slate-700 hover:text-white transition-colors cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            title="Delete"
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <Pagination
              currentPage={safePage}
              totalItems={filtered.length}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
            />
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => !saving && setConfirmOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <h3 className="text-lg font-bold text-slate-950">Confirm Media Upload</h3>
              <p className="text-xs text-slate-500 mt-1">
                Please confirm saving these files for the selected player.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Candidate</span>
                <span className="font-bold text-slate-900">
                  {selectedPlayer?.surnameFirstNameDobKey || '—'}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">ID No.</span>
                <span className="font-mono font-semibold text-slate-800">
                  {selectedPlayer?.idNo || '—'}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Campaign</span>
                <span className="font-semibold text-[#0B6B46]">
                  {selectedCampaign?.campaignCountry || '—'} ·{' '}
                  {formatDisplayDate(selectedCampaign?.campaignDate)}
                </span>
              </div>
              {imageFile && (
                <div className="pt-2 border-t border-slate-200/80 flex justify-between gap-2">
                  <span className="text-slate-500">Profile Image</span>
                  <span className="font-semibold text-slate-900 truncate max-w-[200px]">
                    {imageFile.name}
                    {existingProfileImage ? ' (replaces existing)' : ''}
                  </span>
                </div>
              )}
              {videoFiles.length > 0 && (
                <div className="pt-2 border-t border-slate-200/80 flex justify-between gap-2">
                  <span className="text-slate-500">Videos</span>
                  <span className="font-semibold text-indigo-700">
                    {videoFiles.length} video{videoFiles.length > 1 ? 's' : ''} selected
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                disabled={saving}
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleConfirmSave}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#0C5F42] hover:bg-[#094D35] text-white shadow-sm cursor-pointer disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Confirm & Save'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {viewingItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setViewingItem(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-950">
                  {viewingItem.title || viewingItem.fileName}
                </h3>
                <p className="text-xs text-slate-500">
                  {viewingItem.surnameFirstNameDobKey} · {viewingItem.idNo} ·{' '}
                  {viewingItem.campaignCountry || '—'} ({formatDisplayDate(viewingItem.campaignDate)})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingItem(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-slate-950 flex items-center justify-center max-h-[70vh] overflow-hidden">
              {viewingItem.mediaType === 'video' ? (
                <video
                  src={`${baseUrl}${viewingItem.fileUrl}`}
                  controls
                  autoPlay
                  className="max-h-[70vh] w-full"
                />
              ) : (
                <img
                  src={`${baseUrl}${viewingItem.fileUrl}`}
                  alt={viewingItem.title || viewingItem.fileName}
                  className="max-h-[70vh] w-auto object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
