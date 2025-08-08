import React, { useEffect, useState, useRef } from "react";
import ResetBtn from "./components/ResetButton";
import SalesPrompts from "./components/SalesPromptButton";
import ChatBot, {Button} from "react-chatbotify";
import { FaPaperPlane } from "react-icons/fa";
import styles from "./chatbot/Styles";
import "./chatbot/wellsfargo-chatbot.css"
import ChatIcon from "./assets/chat-bold.svg"


// Wells Fargo colors
const WF_RED = "#b40001";
const WF_RED_DARK = "#8e0000";

// Helper function to format file size
const formatBytes = (bytes: number, decimals = 2): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

// Function to get file icon based on type
const getFileIcon = (fileType: string) => {
    if (fileType.startsWith('image/')) return '🖼️';
    if (fileType.includes('pdf')) return '📄';
    if (fileType.includes('word') || fileType.includes('document')) return '📝';
    if (fileType.includes('excel') || fileType.includes('sheet')) return '📊';
    return '📎';
};

export default function App() {
    const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [mentionQuery, setMentionQuery] = useState('');
    const [collapsed, setCollapsed] = useState(true);

    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const inputRef = useRef<HTMLTextAreaElement | HTMLInputElement | null>(null);

    // Create hidden file input on mount
    useEffect(() => {
        const fi = document.createElement("input");
        fi.type = "file";
        fi.multiple = true;
        fi.accept = ".pdf,.doc,.docx,.jpg,.jpeg,.png,.txt,.csv,.xlsx";
        fi.style.display = "none";
        fi.style.position = "absolute";
        fi.style.left = "-9999px";

        fi.addEventListener("change", () => {
            const fileList = fi.files ?? [];
            if (fileList.length > 0) {
                const newFiles = Array.from(fileList);
                setAttachedFiles(prev => [...prev, ...newFiles]);
                console.log("📎 Files attached:", newFiles.map(f => f.name));
            }
            fi.value = "";
        });

        document.body.appendChild(fi);
        fileInputRef.current = fi;

        return () => {
            if (fileInputRef.current) {
                document.body.removeChild(fileInputRef.current);
                fileInputRef.current = null;
            }
        };
    }, []);

    // Monitor input for "@" trigger and "@files" command
    useEffect(() => {
        const setupInputMonitoring = () => {
            const inputElement = document.querySelector('.rcb-chat-input textarea') as HTMLTextAreaElement ||
                document.querySelector('.rcb-chat-input input') as HTMLInputElement;

            if (inputElement && inputElement !== inputRef.current) {
                inputRef.current = inputElement;

                if (inputElement.dataset.filesListenerAttached === 'true') return;
                inputElement.dataset.filesListenerAttached = 'true';

                console.log('🎯 Monitoring input for @ mentions and @files trigger');

                const handleInput = (e: Event) => {
                    const target = e.target as HTMLInputElement | HTMLTextAreaElement;
                    const value = target.value;
                    const cursorPos = target.selectionStart || 0;

                    if (value.includes('@files')) {
                        console.log('🚀 @files detected! Original value:', `"${value}"`);

                        let newValue = value.replace(/@files\b/g, '');
                        newValue = newValue.replace(/\s+/g, ' ').trim();

                        console.log('🔧 After cleanup:', `"${newValue}"`);
                        target.value = newValue;

                        setTimeout(() => {
                            if (fileInputRef.current) {
                                console.log('📂 Opening file picker...');
                                fileInputRef.current.click();
                            }
                        }, 100);

                        setTimeout(() => {
                            target.focus();
                            target.setSelectionRange(newValue.length, newValue.length);
                        }, 200);

                        setShowSuggestions(false);
                        return;
                    }

                    // Check for @ mention suggestions
                    const textBeforeCursor = value.substring(0, cursorPos);
                    const atIndex = textBeforeCursor.lastIndexOf('@');

                    if (atIndex !== -1 && atIndex === cursorPos - 1) {
                        setShowSuggestions(true);
                        setMentionQuery('');
                    } else if (atIndex !== -1 && cursorPos > atIndex) {
                        const query = textBeforeCursor.substring(atIndex + 1);
                        if (query.length <= 10 && !query.includes(' ')) {
                            setMentionQuery(query);
                            setShowSuggestions(true);
                        } else {
                            setShowSuggestions(false);
                        }
                    } else {
                        setShowSuggestions(false);
                    }
                };

                const handleKeyDown = (e: KeyboardEvent) => {
                    if (showSuggestions && (e.key === 'Escape' || e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
                        setShowSuggestions(false);
                    }
                };

                inputElement.addEventListener('input', handleInput);
                inputElement.addEventListener('keydown', handleKeyDown);
                inputElement.addEventListener('blur', () => {
                    setTimeout(() => setShowSuggestions(false), 200);
                });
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
    }, [showSuggestions]);


    useEffect(() => {
        const preventOverlap = () => {
            const promptButtons = document.querySelector('[class*="prompt"]') ||
                document.querySelector('div[style*="💡 Quick Prompts"]')?.parentElement;
            const attachmentPanel = document.getElementById('file-chips-container');

            if (promptButtons && attachmentPanel) {
                const attachmentHeight = parseInt(attachmentPanel.style.height) || 0;
                (promptButtons as HTMLElement).style.marginBottom = `${attachmentHeight + 50}px`;
            }
        };

        const timer = setInterval(preventOverlap, 500); // Check every 500ms
        return () => clearInterval(timer);
    }, [attachedFiles, collapsed]);


    const selectSuggestion = (suggestion: string) => {
        if (inputRef.current) {
            const input = inputRef.current;
            const value = input.value;
            const cursorPos = input.selectionStart || 0;
            const textBeforeCursor = value.substring(0, cursorPos);
            const atIndex = textBeforeCursor.lastIndexOf('@');

            if (atIndex !== -1) {
                const beforeAt = value.substring(0, atIndex);
                const afterCursor = value.substring(cursorPos);
                const newValue = beforeAt + '@' + suggestion + afterCursor;

                input.value = newValue;
                console.log('🔧 Suggestion selected, new value:', `"${newValue}"`);

                const newCursorPos = atIndex + suggestion.length + 1;
                input.setSelectionRange(newCursorPos, newCursorPos);
                input.focus();

                const inputEvent = new Event('input', { bubbles: true });
                input.dispatchEvent(inputEvent);
            }
        }
        setShowSuggestions(false);
    };

    // Function to remove a file from preview
    const removeFile = (index: number) => {
        setAttachedFiles(prev => prev.filter((_, i) => i !== index));
    };

    // Function to clear all attachments
    const clearAllFiles = () => {
        setAttachedFiles([]);
    };

    // Inject @ mention suggestions dropdown
    useEffect(() => {
        const injectSuggestions = () => {
            const existingSuggestions = document.getElementById('mention-suggestions');
            if (existingSuggestions) {
                existingSuggestions.remove();
            }

            if (!showSuggestions || !inputRef.current) return;

            const inputElement = inputRef.current;
            const inputContainer = inputElement.parentElement;
            if (!inputContainer) return;

            inputContainer.style.position = 'relative';

            const suggestionsContainer = document.createElement('div');
            suggestionsContainer.id = 'mention-suggestions';
            suggestionsContainer.style.cssText = `
                position: absolute;
                bottom: 100%;
                left: 0;
                background: #ffffff;
                border: 1px solid #dee2e6;
                border-radius: 6px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                z-index: 2500;
                min-width: 200px;
                max-height: 150px;
                overflow-y: auto;
            `;

            const suggestions = ['files'];
            const filteredSuggestions = suggestions.filter(s =>
                s.toLowerCase().includes(mentionQuery.toLowerCase())
            );

            if (filteredSuggestions.length === 0) {
                setShowSuggestions(false);
                return;
            }

            filteredSuggestions.forEach(suggestion => {
                const suggestionItem = document.createElement('div');
                suggestionItem.style.cssText = `
                    padding: 8px 12px;
                    cursor: pointer;
                    border-bottom: 1px solid #f1f3f4;
                    transition: background-color 0.2s;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                `;

                suggestionItem.innerHTML = `
                    <span style="font-size: 16px;">📎</span>
                    <span style="font-weight: 500;">@${suggestion}</span>
                    <span style="font-size: 12px; color: #666; margin-left: auto;">Attach files</span>
                `;

                suggestionItem.addEventListener('mouseenter', () => {
                    suggestionItem.style.backgroundColor = '#f8f9fa';
                });

                suggestionItem.addEventListener('mouseleave', () => {
                    suggestionItem.style.backgroundColor = 'transparent';
                });

                suggestionItem.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('🖱️ @files suggestion clicked');
                    selectSuggestion(suggestion);
                });

                suggestionsContainer.appendChild(suggestionItem);
            });

            inputContainer.appendChild(suggestionsContainer);
        };

        const timer = setTimeout(injectSuggestions, 50);
        return () => clearTimeout(timer);
    }, [showSuggestions, mentionQuery]);

    // 🔥 FIXED: File chips with proper collapse functionality
    useEffect(() => {
        const injectFileChips = () => {
            const existingChips = document.getElementById('file-chips-container');
            if (existingChips) {
                existingChips.remove();
            }

            if (attachedFiles.length === 0) {
                const chatBody = document.querySelector('.rcb-chat-body') as HTMLElement;
                if (chatBody) {
                    chatBody.style.paddingBottom = '10px';
                }
                return;
            }

            const chatWindow = document.querySelector('.rcb-chat-window') as HTMLElement;
            const inputContainer = document.querySelector('.rcb-chat-input') as HTMLElement;

            if (chatWindow && inputContainer) {
                chatWindow.style.position = 'relative';

                // 🔥 UPDATED: Larger collapsed size
                const attachmentHeight = collapsed ? 90 : 180;
                const inputHeight = 60;

                const chipsContainer = document.createElement('div');
                chipsContainer.id = 'file-chips-container';
                chipsContainer.style.cssText = `
                    position: absolute;
                    bottom: ${inputHeight}px;
                    left: 8px;
                    right: 8px;
                    height: ${attachmentHeight}px;
                    background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
                    border: 2px solid #9e0000;
                    border-radius: 12px 12px 0 0;
                    padding: ${collapsed ? '12px' : '12px'};
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                    overflow: hidden;
                    box-shadow: 0 -4px 20px rgba(158, 0, 0, 0.15);
                    z-index: 1500;
                    backdrop-filter: blur(10px);
                    transition: height 0.3s ease;
                `;

                // Header - always visible
                const header = document.createElement('div');
                header.style.cssText = `
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    flex-shrink: 0;
                    min-height: ${collapsed ? '40px' : '30px'};
                    width: 100%;
                    padding-bottom: ${collapsed ? '0' : '8px'};
                    border-bottom: ${collapsed ? 'none' : '1px solid #e9ecef'};
                    margin-bottom: ${collapsed ? '0' : '4px'};
                `;

                // Title with file count
                const title = document.createElement('div');
                title.style.cssText = `
                    font-size: ${collapsed ? '16px' : '14px'};
                    font-weight: 600;
                    color: #9e0000;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    flex: 1;
                `;
                title.innerHTML = `<span style="font-size: ${collapsed ? '22px' : '18px'};">📎</span> Attached Files (${attachedFiles.length})`;

                // Button container
                const buttonContainer = document.createElement('div');
                buttonContainer.style.cssText = `
                    display: flex;
                    gap: 8px;
                    align-items: center;
                    flex-shrink: 0;
                `;

                // Clear All button
                const clearAllButton = document.createElement('button');
                clearAllButton.style.cssText = `
                    background: #dc3545;
                    color: white;
                    border: none;
                    border-radius: 6px;
                    padding: ${collapsed ? '8px 10px' : '6px 8px'};
                    font-size: ${collapsed ? '12px' : '11px'};
                    cursor: pointer;
                    transition: all 0.2s ease;
                    font-weight: 500;
                    flex-shrink: 0;
                    height: ${collapsed ? '32px' : '28px'};
                `;
                clearAllButton.innerHTML = '<i class="fas fa-magic"></i> Clear All';

                clearAllButton.addEventListener('mouseenter', () => {
                    clearAllButton.style.background = '#c82333';
                    clearAllButton.style.transform = 'scale(1.05)';
                });
                clearAllButton.addEventListener('mouseleave', () => {
                    clearAllButton.style.background = '#dc3545';
                    clearAllButton.style.transform = 'scale(1)';
                });
                clearAllButton.addEventListener('click', clearAllFiles);

                // Toggle button with arrows
                const toggleButton = document.createElement('button');
                toggleButton.style.cssText = `
                    background: #007bff;
                    color: white;
                    border: none;
                    border-radius: 6px;
                    padding: ${collapsed ? '8px 12px' : '6px 10px'};
                    font-size: ${collapsed ? '16px' : '14px'};
                    cursor: pointer;
                    transition: all 0.2s ease;
                    font-weight: 500;
                    flex-shrink: 0;
                    min-width: ${collapsed ? '40px' : '32px'};
                    height: ${collapsed ? '32px' : '28px'};
                    display: flex;
                    align-items: center;
                    justify-content: center;
                `;
                toggleButton.innerHTML = collapsed ? '&#9650;' : '&#9660;'; // ▲ or ▼
                toggleButton.title = collapsed ? 'Expand attachments' : 'Collapse attachments';

                toggleButton.addEventListener('mouseenter', () => {
                    toggleButton.style.background = '#0056b3';
                    toggleButton.style.transform = 'scale(1.1)';
                });
                toggleButton.addEventListener('mouseleave', () => {
                    toggleButton.style.background = '#007bff';
                    toggleButton.style.transform = 'scale(1)';
                });
                toggleButton.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('🔄 Toggle clicked, changing from:', collapsed ? 'collapsed' : 'expanded');
                    setCollapsed(!collapsed);
                });

                buttonContainer.appendChild(clearAllButton);
                buttonContainer.appendChild(toggleButton);
                header.appendChild(title);
                header.appendChild(buttonContainer);
                chipsContainer.appendChild(header);

                // File content - only show when expanded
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
                    fileList.className = 'file-list-scroll';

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
                            position: relative;
                            overflow: hidden;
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
                                box-shadow: 0 1px 3px rgba(220, 53, 69, 0.3);
                            " title="Remove ${file.name}">×</button>
                        `;

                        // Hover effects
                        fileChip.addEventListener('mouseenter', () => {
                            fileChip.style.transform = 'translateY(-2px) scale(1.02)';
                            fileChip.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
                            fileChip.style.borderColor = '#9e0000';
                        });

                        fileChip.addEventListener('mouseleave', () => {
                            fileChip.style.transform = 'translateY(0) scale(1)';
                            fileChip.style.boxShadow = '0 2px 6px rgba(0,0,0,0.1)';
                            fileChip.style.borderColor = '#dee2e6';
                        });

                        const removeButton = fileChip.querySelector('button');
                        removeButton?.addEventListener('click', (e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            removeFile(index);
                        });

                        removeButton?.addEventListener('mouseenter', () => {
                            if (removeButton) {
                                removeButton.style.transform = 'scale(1.1)';
                                removeButton.style.background = 'linear-gradient(135deg, #c82333 0%, #a71e2a 100%)';
                            }
                        });

                        removeButton?.addEventListener('mouseleave', () => {
                            if (removeButton) {
                                removeButton.style.transform = 'scale(1)';
                                removeButton.style.background = 'linear-gradient(135deg, #dc3545 0%, #c82333 100%)';
                            }
                        });

                        fileList.appendChild(fileChip);
                    });

                    chipsContainer.appendChild(fileList);

                    // Status message only when expanded
                    const statusDiv = document.createElement('div');
                    statusDiv.style.cssText = `
                        font-size: 11px;
                        color: #6c757d;
                        text-align: center;
                        padding-top: 8px;
                        border-top: 1px solid #e9ecef;
                        margin-top: 4px;
                        font-style: italic;
                        background: rgba(158, 0, 0, 0.05);
                        margin: 8px -12px -12px -12px;
                        padding: 8px 12px;
                        border-radius: 0 0 12px 12px;
                        flex-shrink: 0;
                    `;
                    statusDiv.innerHTML = `📎 Files will be sent with every message • Type "@" for more options`;

                    chipsContainer.appendChild(statusDiv);
                }

                chatWindow.appendChild(chipsContainer);

                // Adjust chat body padding
                const chatBody = document.querySelector('.rcb-chat-body') as HTMLElement;
                if (chatBody) {
                    const paddingBottom = collapsed ? '150px' : '200px';
                    chatBody.style.paddingBottom = paddingBottom;
                    chatBody.style.transition = 'padding-bottom 0.3s ease';
                }
            }
        };

        const timer = setTimeout(injectFileChips, 100);
        return () => clearTimeout(timer);
    }, [attachedFiles, collapsed]);

    // 🔥 Force scroll to bottom and ensure scrollability
    useEffect(() => {
        const ensureScrollable = () => {
            const chatBody = document.querySelector('.rcb-chat-body') as HTMLElement;
            if (chatBody) {
                chatBody.style.minHeight = '400px';
                chatBody.style.height = 'auto';
                chatBody.style.overflowY = 'auto';
                chatBody.style.overflowX = 'hidden';

                setTimeout(() => {
                    chatBody.scrollTop = chatBody.scrollHeight;
                }, 100);
            }
        };

        ensureScrollable();

        const observer = new MutationObserver(ensureScrollable);
        const chatWindow = document.querySelector('.rcb-chat-window');

        if (chatWindow) {
            observer.observe(chatWindow, {
                childList: true,
                subtree: true
            });
        }

        return () => observer.disconnect();
    }, [attachedFiles]);


    const patchInputBarStyles = (inputElement: HTMLElement) => {
        const sendButton = inputElement.querySelector(
            'button[data-testid="rcb-send-button"]'
        ) as HTMLButtonElement;

        if (sendButton) {
            sendButton.style.cssText = `
                background: ${WF_RED}; color: #ffffff; border: none; border-radius: 50%;
                width: 42px; height: 42px; min-width: 42px; min-height: 42px;
                display: flex; align-items: center; justify-content: center; cursor: pointer;
                box-shadow: 0 2px 4px rgba(0,0,0,0.15); transition: all 0.15s; outline: none;
            `;
            sendButton.onmouseenter = () => {
                sendButton.style.background = WF_RED_DARK;
                sendButton.style.transform = "scale(1.06)";
            };
            sendButton.onmouseleave = () => {
                sendButton.style.background = WF_RED;
                sendButton.style.transform = "none";
            };
        }
    };

    // Helper function to scroll to bottom
    const scrollToBottom = () => {
        setTimeout(() => {
            const chatBody = document.querySelector('.rcb-chat-body') as HTMLElement;
            if (chatBody) {
                chatBody.scrollTop = chatBody.scrollHeight;
            }
        }, 100);
    };

    // Send files with messages function
    const sendAttachedFilesOnly = async (params: any) => {
        const { userInput, injectMessage } = params;
        const message = userInput?.trim() || "";

        console.log("Processing files for message:", {
            message,
            filesAttached: attachedFiles.length,
            fileNames: attachedFiles.map(f => f.name)
        });

        if (message.length > 0 && attachedFiles.length > 0) {
            console.log("✅ Sending files with message in current flow state");

            for (const file of attachedFiles) {
                const url = URL.createObjectURL(file);
                const fileMessage = `
                    <div style="padding: 12px; border: 1px solid #ccc; border-radius: 8px; background: #f9f9f9; margin: 5px 0;">
                        ${getFileIcon(file.type)} <strong>File:</strong> ${file.name} (${formatBytes(file.size)})
                        <br />
                        <a href="${url}" download="${file.name}" style="color: #007bff; text-decoration: none;">📥 Download File</a>
                    </div>
                `;
                await injectMessage(fileMessage, "bot");
            }

            await injectMessage(`✅ Sent ${attachedFiles.length} file(s) with your message. Files remain in queue for future messages.`, "bot");

            // Scroll to bottom after sending
            scrollToBottom();
        }

        return { message, hasFiles: attachedFiles.length > 0 };
    };

    const flow = {
        start: {
            message: "Hello! How can I help you today?",
            options: ["Sales", "Support", "General Inquiry"],
            chatDisabled: true,
            path: (p: { userInput: string }) =>
                p.userInput === "Sales"
                    ? "sales"
                    : p.userInput === "Support"
                        ? "support"
                        : "general"
        },

        sales: {
            component: SalesPrompts,
            chatDisabled: false,
            path: async (params: any) => {
                const result = await sendAttachedFilesOnly(params);
                const t = result.message.toLowerCase();

                if (t.includes("package")) return "salesPackages";
                if (t.includes("representative")) return "salesRep";
                if (t.includes("pricing")) return "pricing";
                return "end";
            }
        },

        salesPackages: {
            message: "📦 Our sales packages include:\n• Starter\n• Professional\n• Enterprise\n\nWhich one interests you?",
            chatDisabled: false,
            path: async (params: any) => {
                await sendAttachedFilesOnly(params);
                return "end";
            }
        },

        salesRep: {
            message: "🧑‍💼 Sure! A sales representative will join shortly. Anything specific you'd like them to prepare?\n\n💡 **Tip: Type '@' to see attachment options or '@files' to attach directly!**",
            chatDisabled: false,
            path: async (params: any) => {
                const result = await sendAttachedFilesOnly(params);
                const t = result.message.toLowerCase();

                if (t.includes("video")) return "videocall";
                if (t.includes("audio")) return "audiocall";
                return "end";
            }
        },

        videocall: {
            message: "Setting up video call...",
            chatDisabled: false,
            path: async (params: any) => {
                await sendAttachedFilesOnly(params);
                return "end";
            }
        },

        audiocall: {
            message: "Setting up audio call...",
            chatDisabled: false,
            path: async (params: any) => {
                await sendAttachedFilesOnly(params);
                return "end";
            }
        },

        pricing: {
            message: "💰 Pricing starts at $29/month for Basic. Would you like a full price list?",
            chatDisabled: false,
            path: async (params: any) => {
                await sendAttachedFilesOnly(params);
                return "end";
            }
        },

        support: {
            message: "You chose Support. Describe the issue and I'll help.",
            chatDisabled: false,
            path: async (params: any) => {
                await sendAttachedFilesOnly(params);
                return "end";
            }
        },

        general: {
            message: "You chose General Inquiry. Ask me anything!",
            chatDisabled: false,
            path: async (params: any) => {
                await sendAttachedFilesOnly(params);
                return "end";
            }
        },

        end: {
            message: "Writing At the end how was our servive you say it. \n The options are looking good is it really goood",
            chatDisabled: false,
            path: async (params: any) => {
                const result = await sendAttachedFilesOnly(params);

                if (/start over|restart/i.test(result.message)) {
                    return "start";
                }

                return "end";
            }
        }
    };

    const settings = {
        general: {
            primaryColor: "#D71920",
            secondaryColor: "#003366",
            fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        },

        chatInput: {
            enabledPlaceholderText: "Type your message here... (type @files to attach files)",
            disabled: false,
            sendButtonIcon: FaPaperPlane,
            allowNewline: true,
            buttons: [
                Button.SEND_MESSAGE_BUTTON
            ],
            onInputMount: patchInputBarStyles
        },
        header: {
            title: "Wells Fargo Assistant",
            showAvatar: true,
            buttons: [<ResetBtn key="rst" />]
        },
        footer: {
            text: "",                    // Remove footer text
        },
        chatHistory: {
            storageKey: "wells_fargo_chat_history",
        },
        tooltip:{
            mode: "NEVER",
            // text: "chat with us!!"
        },
        chatButton: {
            icon: ChatIcon
        }
    };

    const injectGlobalStyles = () => {
        const styleId = 'wells-fargo-send-button-styles';
        const existingStyle = document.getElementById(styleId);
        if (existingStyle) {
            existingStyle.remove();
        }

        const style = document.createElement('style');
        style.id = styleId;
        style.textContent = `
    
        button[data-testid="rcb-send-button"],
        button[aria-label*="send"],
        .rcb-send-button,
        .rcb-chat-input button:last-child {
            background: ${WF_RED} !important;
            color: #ffffff !important;
            border: none !important;
            border-radius: 50% !important;
            width: 42px !important;
            height: 42px !important;
            min-width: 42px !important;
            min-height: 42px !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            cursor: pointer !important;
            box-shadow: 0 2px 4px rgba(0,0,0,0.15) !important;
            transition: background 0.15s, transform 0.15s !important;
            outline: none !important;
        }
        
        button[data-testid="rcb-send-button"]:hover,
        button[aria-label*="send"]:hover,
        .rcb-send-button:hover,
        .rcb-chat-input button:last-child:hover {
            background: ${WF_RED_DARK} !important;
            transform: scale(1.06) !important;
        }

        .rcb-chat-body {
            overflow-y: auto !important;
            overflow-x: hidden !important;
            max-height: calc(100vh - 280px) !important;
            min-height: 400px !important;
            height: auto !important;
            scrollbar-width: thin !important;
            scrollbar-color: ${WF_RED} #f1f1f1 !important;
            transition: padding-bottom 0.3s ease !important;
            scroll-behavior: smooth !important;
            display: flex !important;
            flex-direction: column !important;
            
            /* Enable elastic/bounce scrolling */
            overscroll-behavior: auto !important;
            overscroll-behavior-y: auto !important;
            -webkit-overflow-scrolling: touch !important;
        }

        .rcb-chat-body::after {
            content: '' !important;
            flex: 1 !important;
            min-height: 20px !important;
        }

        .rcb-chat-body::-webkit-scrollbar {
            width: 8px !important;
        }

        .rcb-chat-body::-webkit-scrollbar-track {
            background: #f1f1f1 !important;
            border-radius: 4px !important;
        }

        .rcb-chat-body::-webkit-scrollbar-thumb {
            background: ${WF_RED} !important;
            border-radius: 4px !important;
        }

        .rcb-chat-body::-webkit-scrollbar-thumb:hover {
            background: ${WF_RED_DARK} !important;
        }

        .rcb-chat-window {
            display: flex !important;
            flex-direction: column !important;
            height: 100% !important;
            position: relative !important;
            overflow: hidden !important;
            
            /* Enable elastic scrolling on main container */
            overscroll-behavior: auto !important;
            overscroll-behavior-y: auto !important;
        }

        .file-list-scroll::-webkit-scrollbar {
            width: 6px !important;
        }

        .file-list-scroll::-webkit-scrollbar-track {
            background: rgba(241, 241, 241, 0.5) !important;
            border-radius: 3px !important;
        }

        .file-list-scroll::-webkit-scrollbar-thumb {
            background: ${WF_RED} !important;
            border-radius: 3px !important;
        }

        .file-list-scroll::-webkit-scrollbar-thumb:hover {
            background: ${WF_RED_DARK} !important;
        }

        .rcb-chat-input {
            position: relative !important;
            z-index: 1600 !important;
            margin-top: auto !important;
            flex-shrink: 0 !important;
        }

        #mention-suggestions {
            z-index: 2500 !important;
        }

        /* Enable elastic scrolling on all scroll containers */
        .rcb-chat-body, 
        .rcb-chat-window,
        #input-file-chips,
        .file-list-scroll {
            overscroll-behavior: auto !important;
            overscroll-behavior-y: auto !important;
        }

        /* Additional elastic scrolling for input file chips */
        #input-file-chips::-webkit-scrollbar {
            width: 4px !important;
        }

        #input-file-chips::-webkit-scrollbar-track {
            background: rgba(241, 241, 241, 0.5) !important;
            border-radius: 2px !important;
        }

        #input-file-chips::-webkit-scrollbar-thumb {
            background: ${WF_RED} !important;
            border-radius: 2px !important;
        }

        #input-file-chips::-webkit-scrollbar-thumb:hover {
            background: ${WF_RED_DARK} !important;
        }
    `;

        document.head.appendChild(style);
    };


    useEffect(() => {
        injectGlobalStyles();
    }, []);

    return (
        <ChatBot
            flow={flow}
            styles={styles}
            settings={settings}
        />
    );
}
