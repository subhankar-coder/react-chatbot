import type { Styles } from "react-chatbotify";

const redGoldenWellsFargoStyles: Styles = {
    // ═══════════════════════════════════════════════════════
    // MAIN WINDOW & LAYOUT (Red & Golden Theme)
    // ═══════════════════════════════════════════════════════

    chatWindowStyle: {
        backgroundColor: "#fff9f7",
        border: "3px solid #D71920",
        borderRadius: "12px",
        overflow: "hidden",
        height: "90%",
        width: "30%",
        marginLeft: "auto",
        marginRight: "20px",
        marginTop: "5vh",
        maxHeight: "95vh",
        minWidth: "350px",
        minHeight: "90vh",
        boxShadow: "0 8px 32px rgba(215, 25, 32, 0.2), 0 2px 8px rgba(218, 165, 32, 0.1)",
        fontFamily: "'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
    },

    headerStyle: {
        background: "linear-gradient(135deg, #D71920 0%, #B71C1C 100%)",
        color: "#FFD700",
        padding: "18px 22px",
        fontWeight: 700,
        fontSize: "17px",
        display: "flex",
        alignItems: "center",
        gap: "12px",
        borderBottom: "2px solid #FFD700",
        boxShadow: "0 2px 8px rgba(215, 25, 32, 0.3)",
    },

    bodyStyle: {
        backgroundColor: "#fefdf8",
        padding: "16px",
        scrollbarWidth: "thin",
        scrollbarColor: "#D71920 #f5f5f5",
        minHeight: "calc(100% - 120px)",
        background: "linear-gradient(to bottom, #ffffff 0%, #fefdf8 100%)",
    },

    // ═══════════════════════════════════════════════════════
    // INPUT AREA (Red & Golden Scrollable)
    // ═══════════════════════════════════════════════════════

    chatInputContainerStyle: {
        backgroundColor: "#fff9e6",
        borderTop: "2px solid #FFD700",
        padding: "16px",
        position: "sticky",
        bottom: 0,
        boxShadow: "inset 0 2px 4px rgba(255, 215, 0, 0.1)",
    },

    chatInputAreaStyle: {
        backgroundColor: "#ffffff",
        border: "2px solid #DAA520",
        borderRadius: "10px",
        padding: "14px 18px",
        fontSize: "14px",
        lineHeight: "1.5",
        color: "#8B0000",
        fontFamily: "'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
        fontWeight: 500,
        resize: "none",
        outline: "none",
        transition: "all 0.3s ease",
        boxShadow: "inset 0 2px 4px rgba(218, 165, 32, 0.1)",

        // ⭐ SCROLLABLE PROPERTIES
        minHeight: "22px",
        maxHeight: "110px",
        overflowY: "auto",
        overflowX: "hidden",
    },

    chatInputAreaFocusedStyle: {
        borderColor: "#D71920",
        boxShadow: "0 0 0 3px rgba(215, 25, 32, 0.15), inset 0 2px 4px rgba(255, 215, 0, 0.2)",
    },

    chatInputAreaDisabledStyle: {
        backgroundColor: "#f5f5f5",
        borderColor: "#cccccc",
        color: "#999999",
        cursor: "not-allowed",
    },

    // ═══════════════════════════════════════════════════════
    // MESSAGE BUBBLES (Red & Golden)
    // ═══════════════════════════════════════════════════════

    userBubbleStyle: {
        background: "linear-gradient(135deg, #D71920 0%, #B71C1C 100%)",
        color: "#ffffff",
        borderRadius: "18px 18px 4px 18px",
        padding: "14px 18px",
        maxWidth: "75%",
        marginLeft: "auto",
        marginBottom: "12px",
        fontSize: "14px",
        fontWeight: 500,
        lineHeight: "1.4",
        boxShadow: "0 3px 12px rgba(215, 25, 32, 0.3)",
        border: "1px solid rgba(255, 215, 0, 0.2)",
        textAlign: "left"
    },

    // ⭐ GOLDEN BOT BUBBLE
    botBubbleStyle: {
        background: "linear-gradient(135deg, #FFF8DC 0%, #F5E6A3 100%)",
        color: "#8B4513",
        border: "2px solid #DAA520",
        borderRadius: "18px 18px 18px 4px",
        padding: "14px 18px",
        maxWidth: "75%",
        marginRight: "auto",
        marginBottom: "12px",
        fontSize: "14px",
        fontWeight: 500,
        lineHeight: "1.4",
        boxShadow: "0 3px 12px rgba(218, 165, 32, 0.25)",
        textAlign: "left"
    },

    // ═══════════════════════════════════════════════════════
    // INTERACTIVE ELEMENTS (Red & Golden)
    // ═══════════════════════════════════════════════════════

    botOptionStyle: {
        background: "linear-gradient(135deg, #ffffff 0%, #fff9e6 100%)",
        border: "2px solid #FFD700",
        color: "#D71920",
        padding: "12px 20px",
        borderRadius: "25px",
        cursor: "pointer",
        transition: "all 0.3s ease",
        fontSize: "13px",
        fontWeight: 600,
        margin: "6px 4px",
        boxShadow: "0 3px 10px rgba(255, 215, 0, 0.3)",
    },

    botOptionHoveredStyle: {
        background: "linear-gradient(135deg, #FFD700 0%, #DAA520 100%)",
        color: "#8B0000",
        transform: "translateY(-2px)",
        boxShadow: "0 6px 18px rgba(255, 215, 0, 0.4)",
        borderColor: "#B8860B",
    },

    // ═══════════════════════════════════════════════════════
    // BUTTONS (Red & Golden)
    // ═══════════════════════════════════════════════════════

    sendButtonStyle: {
        width: "44px",
        height: "44px",
        borderRadius: "50%",
        border: "2px solid #FFD700",
        background: "linear-gradient(135deg, #D71920 0%, #B71C1C 100%)",
        color: "#FFD700",
        fontSize: "18px",
        cursor: "pointer",
        transition: "all 0.3s ease",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 4px 16px rgba(215, 25, 32, 0.3), inset 0 1px 0 rgba(255, 215, 0, 0.2)",
    },

    sendButtonHoveredStyle: {
        background: "linear-gradient(135deg, #B71C1C 0%, #8B0000 100%)",
        transform: "scale(1.1)",
        boxShadow: "0 6px 24px rgba(215, 25, 32, 0.4), inset 0 1px 0 rgba(255, 215, 0, 0.3)",
        borderColor: "#F4C430",
    },

    sendButtonDisabledStyle: {
        background: "#e0e0e0",
        color: "#999999",
        borderColor: "#cccccc",
        cursor: "not-allowed",
        transform: "none",
        boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
    },

    // ⭐ FIXED CHAT BUTTON POSITIONING
    chatButtonStyle: {
        background: "transparent",
        border: "none",
        borderRadius: 0,
        boxShadow: "none",
        width: "auto",
        height: "auto",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "fixed",
        right: "20px",
        bottom: "20px",
        zIndex: 1000,
        padding: 0,
        minWidth: "unset",
        minHeight: "unset",
        maxWidth: "unset",
        maxHeight: "unset"
    },
    chatIconStyle: {
        color: "#FFD700",
        width: "100px",
        height: "100px",
        display: "block",
    },


// ICONS (Golden & Clean)
    sendIconStyle: {
        color: "#FFD700",
        fontSize: "22px",
        filter: "drop-shadow(0 1px 2px rgba(215, 25, 32, 0.06))",
    },

    sendIconHoveredStyle: {
        color: "#D71920",             // icon turns red on hover
        background: "transparent",    // no yellow background!
        borderRadius: "50%",
        transform: "scale(1.0)",     // very slight scale effect
        boxShadow: "0 1px 6px rgba(215, 25, 32, 0.1)", // subtle shadow
    },


    sendIconDisabledStyle: {
        color: "#E0C963",
        opacity: 0.5,
        filter: "none",
    },

    // chatIconStyle: {
    //     color: "#FFD700",
    //     fontSize: "28px",
    //     filter: "drop-shadow(0 2px 4px rgba(215, 25, 32, 0.12))",
    // },


    // ═══════════════════════════════════════════════════════
    // UTILITY STYLES (Red & Golden)
    // ═══════════════════════════════════════════════════════

    loadingSpinnerStyle: {
        borderColor: "#FFD700",
        borderTopColor: "transparent",
    },

    characterLimitStyle: {
        color: "#B8860B",
        fontSize: "11px",
        textAlign: "right",
        padding: "4px",
        fontWeight: 500,
    },

    characterLimitReachedStyle: {
        color: "#D71920",
        fontWeight: "bold",
    },

    // ═══════════════════════════════════════════════════════
    // NOTIFICATIONS (Red & Golden)
    // ═══════════════════════════════════════════════════════

    notificationBadgeStyle: {
        background: "linear-gradient(135deg, #D71920 0%, #B71C1C 100%)",
        color: "#FFD700",
        borderRadius: "50%",
        fontSize: "10px",
        fontWeight: "bold",
        border: "1px solid #FFD700",
    },

    toastPromptStyle: {
        background: "linear-gradient(135deg, #ffffff 0%, #fff9e6 100%)",
        border: "2px solid #FFD700",
        color: "#8B4513",
        borderRadius: "12px",
        padding: "14px 18px",
        fontSize: "13px",
        fontWeight: 600,
        boxShadow: "0 4px 16px rgba(255, 215, 0, 0.3)",
        transition: "all 0.3s ease",
    },

    toastPromptHoveredStyle: {
        background: "linear-gradient(135deg, #FFD700 0%, #DAA520 100%)",
        color: "#8B0000",
        transform: "translateY(-2px)",
        boxShadow: "0 6px 20px rgba(255, 215, 0, 0.4)",
    },

    tooltipStyle: {
        background: "linear-gradient(135deg, #8B4513 0%, #654321 100%)",
        color: "#FFD700",
        borderRadius: "6px",
        padding: "8px 12px",
        fontSize: "12px",
        boxShadow: "0 4px 12px rgba(139, 69, 19, 0.4)",
    },

    // ═══════════════════════════════════════════════════════
    // TYPING INDICATOR (Golden)
    // ═══════════════════════════════════════════════════════

    rcbTypingIndicatorContainerStyle: {
        padding: "14px 18px",
        margin: "8px 0",
        background: "linear-gradient(135deg, #fff9e6 0%, #f5f5dc 100%)",
        borderRadius: "18px 18px 18px 4px",
        border: "2px solid #DAA520",
        boxShadow: "0 2px 8px rgba(218, 165, 32, 0.2)",
    },

    rcbTypingIndicatorDotStyle: {
        backgroundColor: "#D71920",
        width: "7px",
        height: "7px",
        borderRadius: "50%",
        margin: "0 2px",
        boxShadow: "0 2px 4px rgba(215, 25, 32, 0.3)",
    },

};

export default redGoldenWellsFargoStyles;
