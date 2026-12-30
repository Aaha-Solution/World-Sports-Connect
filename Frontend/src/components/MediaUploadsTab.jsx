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
  const fileInputRef = useRef(null);
  const [selectedPlayerId, setSelectedPlayerId] = useState('');
  const [selectedCampaignKey, setSelectedCampaignKey] = useState('');
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [uploading, setUploading] = useState(false);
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
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileChange = (e) => {
    const picked = e.target.files?.[0] || null;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(picked);
    setPreviewUrl(picked ? URL.createObjectURL(picked) : '');
    setError('');
  };

  const handleReset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setTitle('');
    setFile(null);
    setPreviewUrl('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!selectedPlayerId) {
      setError('Please select a player candidate first.');
      return;
    }
    if (!file) {
      setError('Please select an image or video file to upload.');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('playerId', selectedPlayerId);
      formData.append('title', title.trim() || file.name);
      if (selectedCampaign?.campaignCountry) {
        formData.append('campaignCountry', selectedCampaign.campaignCountry);
      }
      if (selectedCampaign?.campaignDate) {
        formData.append('campaignDate', selectedCampaign.campaignDate);
      }
      formData.append('file', file);

      const res = await uploadMedia(formData);
      setSuccess(
        `${res.record.mediaType === 'video' ? 'Video' : 'Image'} "${res.record.title}" uploaded for ${res.record.surnameFirstNameDobKey}.`
      );
      handleReset();
      onRefresh();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload file.');
    } finally {
      setUploading(false);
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
      {/* Upload Form */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-5 sm:p-6">
        <div className="mb-4 pb-3 border-b border-slate-200/80">
          <h2 className="text-lg font-bold text-slate-950">Image &amp; Video Uploads</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Upload player photos and highlight videos linked to their Unique ID and campaign.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-medium text-[#0B6B46] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleUpload} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-[#F8FAF9] border border-slate-200/70 rounded-2xl p-3.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Candidate (Player)
              </label>
              <select
                value={selectedPlayerId}
                onChange={(e) => {
                  setSelectedPlayerId(e.target.value);
                  setError('');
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

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Title / Label
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Profile photo, Sprint clip..."
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0B6B46]/25 focus:border-[#0B6B46]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Image or Video File
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*"
                onChange={handleFileChange}
                className="w-full text-xs text-slate-600 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-[#0B6B46] hover:file:bg-emerald-100 border border-slate-200 rounded-xl bg-white p-1 cursor-pointer"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {file && previewUrl ? (
              <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl p-2 pr-4">
                {file.type.startsWith('video/') ? (
                  <video
                    src={previewUrl}
                    className="w-20 h-14 rounded-lg object-cover bg-slate-900"
                    muted
                  />
                ) : (
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="w-20 h-14 rounded-lg object-cover"
                  />
                )}
                <div className="text-xs">
                  <div className="font-semibold text-slate-900 truncate max-w-[220px]">
                    {file.name}
                  </div>
                  <div className="text-slate-500">
                    {file.type.startsWith('video/') ? 'Video' : 'Image'} · {formatFileSize(file.size)}
                  </div>
                </div>
              </div>
            ) : (
              <span className="text-xs text-slate-400">
                Supported formats: JPG, PNG, WebP, MP4, WebM, MOV (max 100 MB)
              </span>
            )}

            <button
              type="submit"
              disabled={uploading || !selectedPlayerId || !file}
              className="inline-flex items-center justify-center gap-2 bg-[#0C5F42] hover:bg-[#094D35] disabled:opacity-60 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-sm transition-colors cursor-pointer disabled:cursor-not-allowed self-end sm:self-auto"
            >
              <Upload className="w-4 h-4" />
              <span>{uploading ? 'Uploading...' : 'Upload Media'}</span>
            </button>
          </div>
        </form>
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
                  {t === 'all' ? 'All' : `${t}s`}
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
                            <ImageIcon className="w-3 h-3" /> Image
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
