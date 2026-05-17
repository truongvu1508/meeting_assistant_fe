import { useRef } from 'react';
import { AudioOutlined, DeleteOutlined, CloudUploadOutlined } from '@ant-design/icons';

const VoiceUploadRow = ({ index, file, onChange, onRemove }) => {
  const ref = useRef(null);

  return (
    <div
      onClick={() => !file && ref.current?.click()}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all ${
        file
          ? 'border-[#1f108e] bg-[#eff4ff]'
          : 'border-dashed border-[#c8c4d5] hover:border-[#1f108e] cursor-pointer'
      }`}
    >
      <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${file ? 'bg-[#1f108e]' : 'bg-[#f5f4fb]'}`}>
        <AudioOutlined style={{ fontSize: 16, color: file ? 'white' : '#777584' }} />
      </div>

      {file ? (
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-[#1f108e] truncate">{file.name}</p>
          <p className="text-xs text-[#777584]">{(file.size / 1024).toFixed(1)} KB · Sample {index + 1}</p>
        </div>
      ) : (
        <div className="flex-1">
          <p className="text-sm font-medium text-[#464553]">Voice sample {index + 1}</p>
          <p className="text-xs text-[#aaa7b8]">MP3, WAV, M4A · 5–30 seconds</p>
        </div>
      )}

      {file ? (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onRemove(); }}
          className="text-[#aaa7b8] hover:text-red-500 transition-colors flex items-center"
        >
          <DeleteOutlined style={{ fontSize: 16 }} />
        </button>
      ) : (
        <CloudUploadOutlined style={{ fontSize: 15, color: '#aaa7b8' }} />
      )}

      <input
        ref={ref}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) onChange(f); e.target.value = ''; }}
      />
    </div>
  );
};

export default VoiceUploadRow;