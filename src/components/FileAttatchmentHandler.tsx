import React, { useState, useEffect, useRef } from 'react';

interface FileAttachmentHandlerProps {
    onFilesChanged: (files: File[]) => void;
    attachedFiles: File[];
    onFileRemove: (index: number) => void;
    onClearAllFiles: () => void;
}

const FileAttachmentHandler: React.FC<FileAttachmentHandlerProps> = ({
                                                                         onFilesChanged,
                                                                         attachedFiles,
                                                                         onFileRemove,
                                                                         onClearAllFiles
                                                                     }) => {
    const hiddenFileInputRef = useRef<HTMLInputElement | null>(null);
    const inputMonitorRef = useRef<HTMLTextAreaElement | HTMLInputElement | null>(null);

    const [collapsed, setCollapsed] = useState(false);

    const formatBytes = (bytes: number): string => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const getFileIcon = (fileType: string): string => {
        if (fileType.startsWith('image/')) return '🖼️';
        if (fileType.includes('pdf')) return '📄';
        if (fileType.includes('word') || fileType.includes('document')) return '📝';
        if (fileType.includes('excel') || fileType.includes('sheet')) return '📊';
        return '📎';
    };

    useEffect(() => {
        if (!hiddenFileInputRef.current) {
            const fileInput = document.createElement('input');
            fileInput.type = 'file';
            fileInput.multiple = true;
            fileInput.accept = '.pdf,.doc,.docx,.jpg,.jpeg,.png,.txt,.csv,.xlsx';
            fileInput.style.display = 'none';
            fileInput.style.position = 'absolute';
            fileInput.style.left = '-9999px';

            fileInput.addEventListener('change', (e) => {
                const target = e.target as HTMLInputElement;
                const fileList = target.files ?? [];
                if (fileList.length > 0) {
                    const newFiles = Array.from(fileList);
                    onFilesChanged(newFiles);
                    console.log(`📎 ${newFiles.length} files attached:`, newFiles.map(f => f.name));
                }
                target.value = '';
            });

            document.body.appendChild(fileInput);
            hiddenFileInputRef.current = fileInput;
        }

        return () => {
            if (hiddenFileInputRef.current) {
                document.body.removeChild(hiddenFileInputRef.current);
                hiddenFileInputRef.current = null;
            }
        };
    }, [onFilesChanged]);

    useEffect(() => {
        const setupInputMonitoring = () => {
            const inputElement = document.querySelector('.rcb-chat-input textarea') as HTMLTextAreaElement ||
                document.querySelector('.rcb-chat-input input') as HTMLInputElement;

            if (inputElement && inputElement !== inputMonitorRef.current) {
                inputMonitorRef.current = inputElement;

                if (inputElement.dataset.fileHandlerAttached === 'true') return;
                inputElement.dataset.fileHandlerAttached = 'true';

                console.log('🎯 FileAttachmentHandler: Monitoring input for @files trigger');

                const handleInputChange = (e: Event) => {
                    const target = e.target as HTMLInputElement | HTMLTextAreaElement;
                    const value = target.value;

                    if (value.includes('@files')) {
                        console.log('🚀 @files detected! Opening file picker...');

                        let cleanedValue = value.replace(/@files\b/g, '');
                        cleanedValue = cleanedValue.replace(/\s+/g, ' ').trim();
                        target.value = cleanedValue;

                        setTimeout(() => {
                            if (hiddenFileInputRef.current) {
                                hiddenFileInputRef.current.click();
                            }
                        }, 100);

                        setTimeout(() => {
                            target.focus();
                            target.setSelectionRange(cleanedValue.length, cleanedValue.length);
                        }, 200);
                    }
                };

                inputElement.addEventListener('input', handleInputChange);
            }
        };

        setupInputMonitoring();

        const observer = new MutationObserver(() => {
            setupInputMonitoring();
        });

        const chatContainer = document.querySelector('.rcb-chat-window') || document.body;
        observer.observe(chatContainer, {
            childList: true,
            subtree: true
        });

        return () => {
            observer.disconnect();
        };
    }, []);

    useEffect(() => {
        const injectFileChips = () => {
            const existingChips = document.getElementById('file-attachment-chips');
            if (existingChips) {
                existingChips.remove();
            }

            const chatBody = document.querySelector('.rcb-chat-body') as HTMLElement;
            const chatWindow = document.querySelector('.rcb-chat-window') as HTMLElement;
            const chatInput = document.querySelector('.rcb-chat-input') as HTMLElement;

            if (attachedFiles.length === 0) {
                if (chatBody) {
                    chatBody.style.height = 'auto';
                    chatBody.style.maxHeight = 'none';
                    chatBody.style.paddingBottom = '10px';
                }
                return;
            }

            if (chatWindow && chatInput) {
                chatWindow.style.position = 'relative';

                const inputHeight = chatInput.offsetHeight || 60;
                const attachmentHeight = collapsed ? 40 : 180; // Dynamic height
                const totalBottomSpace = inputHeight + attachmentHeight + 20;

                if (chatBody) {
                    chatBody.style.height = `calc(100% - ${totalBottomSpace}px)`;
                    chatBody.style.maxHeight = `calc(100% - ${totalBottomSpace}px)`;
                    chatBody.style.overflowY = 'auto';
                    chatBody.style.overflowX = 'hidden';
                    chatBody.style.paddingBottom = '10px';
                    chatBody.style.scrollBehavior = 'smooth';

                    setTimeout(() => {
                        chatBody.scrollTop = chatBody.scrollHeight;
                    }, 200);
                }

                const chipsContainer = document.createElement('div');
                chipsContainer.id = 'file-attachment-chips';
                chipsContainer.style.cssText = `
                    position: absolute;
                    bottom: ${inputHeight + 10}px;
                    left: 8px;
                    right: 8px;
                    height: ${attachmentHeight}px;
                    background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
                    border: 2px solid #9e0000;
                    border-radius: 12px;
                    padding: 12px;
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                    overflow: hidden;
                    box-shadow: 0 -4px 20px rgba(158, 0, 0, 0.15);
                    z-index: 1500;
                    backdrop-filter: blur(10px);
                    transition: height 0.3s ease;
                `;

                // Header with both buttons on the right
                const header = document.createElement('div');
                header.style.cssText = `
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding-bottom: 8px;
                    border-bottom: 1px solid #e9ecef;
                    margin-bottom: 4px;
                    flex-shrink: 0;
                `;

                // Title (left side)
                const title = document.createElement('div');
                title.style.cssText = `
                    font-size: 13px;
                    font-weight: 600;
                    color: #9e0000;
                    display: flex;
                    align-items: center;
                    gap: 6px;
                `;
                title.textContent = `📎 Attached Files (${attachedFiles.length})`;

                // Button container (right side)
                const buttonContainer = document.createElement('div');
                buttonContainer.style.cssText = `
                    display: flex;
                    gap: 8px;
                    align-items: center;
                `;

                // Clear All button
                const clearAllButton = document.createElement('button');
                clearAllButton.style.cssText = `
                    background: #dc3545;
                    color: white;
                    border: none;
                    border-radius: 6px;
                    padding: 4px 8px;
                    font-size: 11px;
                    cursor: pointer;
                    transition: all 0.2s ease;
                    font-weight: 500;
                    flex-shrink: 0;
                `;
                clearAllButton.textContent = 'Clear Files';
                clearAllButton.addEventListener('click', onClearAllFiles);

                // Toggle button beside Clear All
                const toggleButton = document.createElement('button');
                toggleButton.style.cssText = `
                    background: #007bff;
                    color: white;
                    border: none;
                    border-radius: 6px;
                    padding: 4px 8px;
                    font-size: 11px;
                    cursor: pointer;
                    transition: all 0.2s ease;
                    font-weight: 500;
                    flex-shrink: 0;
                `;
                toggleButton.textContent = collapsed ? 'Expand' : 'Collapse';
                toggleButton.addEventListener('click', () => {
                    setCollapsed(!collapsed);
                });

                // Add buttons to container
                buttonContainer.appendChild(clearAllButton);
                buttonContainer.appendChild(toggleButton);

                // Add title and button container to header
                header.appendChild(title);
                header.appendChild(buttonContainer);
                chipsContainer.appendChild(header);

                // Conditionally render file list when not collapsed
                if (!collapsed) {
                    const fileList = document.createElement('div');
                    fileList.style.cssText = `
                        display: flex;
                        flex-wrap: wrap;
                        gap: 8px;
                        max-height: 100px;
                        overflow-y: auto;
                        overflow-x: hidden;
                        padding: 4px;
                        scrollbar-width: thin;
                        scrollbar-color: #9e0000 #f1f1f1;
                        flex: 1;
                    `;

                    attachedFiles.forEach((file, index) => {
                        const fileChip = document.createElement('div');
                        fileChip.style.cssText = `
                            display: inline-flex;
                            align-items: center;
                            background: linear-gradient(135deg, #fff 0%, #f8f9fa 100%);
                            border: 1.5px solid #dee2e6;
                            border-radius: 20px;
                            padding: 6px 10px 6px 8px;
                            font-size: 12px;
                            color: #495057;
                            max-width: 180px;
                            box-shadow: 0 2px 6px rgba(0,0,0,0.1);
                            transition: all 0.3s ease;
                            flex-shrink: 0;
                        `;

                        const fileName = file.name.length > 18 ? file.name.substring(0, 15) + '...' : file.name;
                        const fileSize = formatBytes(file.size);

                        fileChip.innerHTML = `
                            <span style="font-size: 16px; margin-right: 6px;">${getFileIcon(file.type)}</span>
                            <div style="flex: 1; min-width: 0;">
                                <div style="font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                                    ${fileName}
                                </div>
                                <div style="font-size: 10px; color: #6c757d; margin-top: 1px;">
                                    ${fileSize}
                                </div>
                            </div>
                            <button style="
                                background: linear-gradient(135deg, #dc3545 0%, #c82333 100%);
                                color: white;
                                border: none;
                                cursor: pointer;
                                font-size: 12px;
                                font-weight: bold;
                                margin-left: 6px;
                                padding: 0;
                                width: 20px;
                                height: 20px;
                                border-radius: 50%;
                                display: flex;
                                align-items: center;
                                justify-content: center;
                                transition: all 0.2s;
                            " title="Remove ${file.name}">×</button>
                        `;

                        const removeButton = fileChip.querySelector('button');
                        removeButton?.addEventListener('click', (e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            onFileRemove(index);
                        });

                        fileList.appendChild(fileChip);
                    });

                    chipsContainer.appendChild(fileList);

                    // Status message only shown when expanded
                    const statusDiv = document.createElement('div');
                    statusDiv.style.cssText = `
                        font-size: 11px;
                        color: #6c757d;
                        text-align: center;
                        padding: 6px 12px;
                        background: rgba(158, 0, 0, 0.05);
                        margin: 4px -12px -12px -12px;
                        border-radius: 0 0 12px 12px;
                        flex-shrink: 0;
                    `;
                    statusDiv.innerHTML = `📎 Type "@files" to add more • Scroll up to read previous messages`;

                    chipsContainer.appendChild(statusDiv);
                }

                chatWindow.appendChild(chipsContainer);
            }
        };

        const timer = setTimeout(injectFileChips, 150);
        return () => clearTimeout(timer);
    }, [attachedFiles, onFileRemove, onClearAllFiles, collapsed]);

    return null;
};

export default FileAttachmentHandler;
