import React from 'react';
import { Card, Button, Badge, Avatar, Modal, Dropdown, DropdownItem, Select } from '../components/UI';
import { Plus, FileText, Image as ImageIcon, FileCode, MoreVertical, Search, Filter, Download, Trash2, Edit2, ExternalLink } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

const FILES = [
  { id: 1, name: 'Brand_Guidelines_2024.pdf', size: '4.2 MB', type: 'pdf', uploader: 'Sarah Chen', date: 'Mar 12, 2024' },
  { id: 2, name: 'Hero_Illustration.png', size: '1.8 MB', type: 'image', uploader: 'Jordan Smith', date: 'Mar 10, 2024' },
  { id: 3, name: 'Landing_Page_Copy.docx', size: '124 KB', type: 'doc', uploader: 'Alex Rivera', date: 'Mar 08, 2024' },
  { id: 4, name: 'App_Config.json', size: '12 KB', type: 'code', uploader: 'Mia Wong', date: 'Mar 05, 2024' },
];

export const Documents = () => {
  const [isUploadModalOpen, setIsUploadModalOpen] = React.useState(false);

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Documents</h1>
          <p className="text-neutral-500">Centralized file storage for all projects.</p>
        </div>
        <Button variant="primary" onClick={() => setIsUploadModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Upload File
        </Button>
      </header>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input 
            type="text" 
            placeholder="Search files..." 
            className="w-full bg-neutral-0 border border-neutral-200 rounded-md pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-brand-purple/20 transition-all"
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button variant="secondary" size="sm" className="flex-1 sm:flex-none">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {FILES.map((file, i) => (
          <motion.div
            key={file.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card className="p-4 group hover:shadow-md transition-all cursor-pointer">
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-lg bg-neutral-100 flex items-center justify-center">
                  {file.type === 'pdf' && <FileText className="w-5 h-5 text-error-text" />}
                  {file.type === 'image' && <ImageIcon className="w-5 h-5 text-brand-purple" />}
                  {file.type === 'doc' && <FileText className="w-5 h-5 text-neutral-900" />}
                  {file.type === 'code' && <FileCode className="w-5 h-5 text-brand-green" />}
                </div>
                <div className="flex gap-1">
                  <Dropdown trigger={
                    <button className="p-1 hover:bg-neutral-100 rounded text-neutral-500">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  }>
                    <DropdownItem icon={<Download />}>Download</DropdownItem>
                    <DropdownItem icon={<ExternalLink />}>Open in Tab</DropdownItem>
                    <DropdownItem icon={<Edit2 />}>Rename</DropdownItem>
                    <DropdownItem icon={<Trash2 />} variant="danger">Delete</DropdownItem>
                  </Dropdown>
                </div>
              </div>
              <h4 className="text-sm font-bold truncate mb-1">{file.name}</h4>
              <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-4">{file.size}</p>
              <div className="flex items-center justify-between pt-4 border-t border-neutral-100">
                <span className="text-[10px] font-bold text-neutral-500">{file.uploader}</span>
                <span className="text-[10px] font-bold text-neutral-400">{file.date}</span>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <Modal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        title="Upload New File"
        footer={
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setIsUploadModalOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={() => setIsUploadModalOpen(false)}>Upload</Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="border-2 border-dashed border-neutral-200 rounded-2xl p-12 flex flex-col items-center justify-center space-y-4 bg-neutral-50 hover:bg-neutral-100 transition-colors cursor-pointer">
            <div className="w-12 h-12 rounded-full bg-brand-purple/10 flex items-center justify-center">
              <Plus className="w-6 h-6 text-brand-purple" />
            </div>
            <div className="text-center">
              <p className="text-sm font-bold">Click or drag to upload</p>
              <p className="text-xs text-neutral-500 mt-1">PDF, PNG, JPG, DOCX (Max 10MB)</p>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Project Association</label>
            <Select className="input-field">
              <option value="">No Project (General)</option>
              <option value="p1">Aether UI Kit</option>
              <option value="p2">Mobile App V2</option>
            </Select>
          </div>
        </div>
      </Modal>
    </div>
  );
};
