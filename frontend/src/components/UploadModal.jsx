import { useRef, useState } from 'react';
import { CheckCircle2, File, FileText, UploadCloud, X } from 'lucide-react';
import api from '../api/axios';

const UploadModal = ({ isOpen, onClose, onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [uploadState, setUploadState] = useState('idle');
  const [error, setError] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef(null);

  if (!isOpen) return null;

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (selectedFile) => {
    setError('');
    const fileName = selectedFile.name?.toLowerCase() || '';
    const isPdf = selectedFile.type === 'application/pdf' || fileName.endsWith('.pdf');
    const isTxt = selectedFile.type === 'text/plain' || fileName.endsWith('.txt');

    if (!isPdf && !isTxt) {
      setError('Only PDF and TXT files are supported.');
      return;
    }
    if (selectedFile.size > 10 * 1024 * 1024) {
      setError('File size exceeds the 10MB limit.');
      return;
    }
    setFile(selectedFile);
  };

  const removeFile = () => {
    setFile(null);
    setError('');
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploadState('uploading');
    setError('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.post('/notes/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setUploadState('success');
      setTimeout(() => {
        onUploadSuccess(response.data);
        resetAndClose();
      }, 1500);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to upload and process file.');
      setUploadState('idle');
    }
  };

  const resetAndClose = () => {
    if (uploadState === 'uploading') return;
    setFile(null);
    setError('');
    setUploadState('idle');
    setDragActive(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-sm" onClick={resetAndClose} />

      <div className="app-shell relative z-10 mx-auto w-full max-w-xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200/60 bg-white px-6 py-5">
          <h3 className="text-[17px] font-black tracking-tight text-slate-900">Upload Document</h3>
          <button
            onClick={resetAndClose}
            className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-stone-100 hover:text-slate-900 disabled:opacity-50"
            disabled={uploadState === 'uploading'}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="bg-white p-6 sm:p-8">
          {error && (
            <div className="mb-6 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm font-medium text-red-600">
              {error}
            </div>
          )}

          {uploadState === 'success' ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-slate-900 text-white">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="mb-2 text-xl font-black text-slate-900">Upload Complete</h3>
              <p className="font-medium text-slate-500">Your document has been processed.</p>
            </div>
          ) : !file ? (
            <div
              className={`cursor-pointer rounded-[28px] border-2 border-dashed p-10 text-center transition-all duration-200 ${
                dragActive ? 'scale-[0.98] border-slate-900 bg-stone-100' : 'border-slate-300 hover:border-slate-900 hover:bg-stone-50'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
            >
              <input
                ref={inputRef}
                type="file"
                className="hidden"
                accept=".pdf,.txt"
                onChange={handleChange}
              />

              <div className={`mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border shadow-sm transition-colors ${dragActive ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-700'}`}>
                <UploadCloud className="h-6 w-6" />
              </div>
              <p className="mb-1.5 text-[16px] font-black text-slate-900">
                {dragActive ? 'Drop file to upload' : 'Click to browse or drag and drop'}
              </p>
              <p className="text-sm font-medium text-slate-500">
                PDF or TXT up to 10MB
              </p>
            </div>
          ) : (
            <div className="flex items-start gap-4 rounded-[24px] border border-slate-200 bg-stone-50/80 p-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                {file.type === 'application/pdf' ? (
                  <FileText className="h-7 w-7 text-slate-700" />
                ) : (
                  <File className="h-7 w-7 text-slate-700" />
                )}
              </div>
              <div className="min-w-0 flex-1 pt-0.5">
                <p className="truncate text-[15px] font-black text-slate-900">
                  {file.name}
                </p>
                <p className="mt-1 text-sm font-medium text-slate-500">
                  {(file.size / 1024 / 1024).toFixed(2)} MB • {file.type === 'application/pdf' ? 'PDF Documentation' : 'Plain Text'}
                </p>

                {uploadState === 'uploading' && (
                  <div className="mt-5">
                    <div className="mb-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                      <div className="h-full w-1/2 animate-[progress_1.5s_ease-in-out_infinite] rounded-full bg-slate-900"></div>
                    </div>
                    <p className="text-xs font-bold text-slate-700">
                      AI is reading and extracting concepts...
                    </p>
                    <style dangerouslySetInnerHTML={{ __html: `
                      @keyframes progress {
                        0% { transform: translateX(-100%); }
                        100% { transform: translateX(200%); }
                      }
                    ` }} />
                  </div>
                )}
              </div>
              {uploadState === 'idle' && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFile();
                  }}
                  className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-200/50 hover:text-slate-900"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>
          )}
        </div>

        {uploadState !== 'success' && (
          <div className="flex justify-end gap-3 border-t border-slate-200/60 bg-stone-50 px-6 py-4">
            <button
              type="button"
              onClick={resetAndClose}
              disabled={uploadState === 'uploading'}
              className="flat-btn-secondary"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleUpload}
              disabled={!file || uploadState === 'uploading'}
              className="flat-btn-primary"
            >
              {uploadState === 'uploading' ? 'Analyzing...' : 'Upload Document'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default UploadModal;
