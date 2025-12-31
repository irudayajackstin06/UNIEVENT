# Gemini AI Chat Integration Setup Guide

## Overview
A Gemini AI assistant chat has been integrated into your application. A chat button is now available on the login page for users to interact with an AI assistant before logging in.

## Installation Complete ✓

The following has been set up:

1. **@google/generative-ai** package installed
2. **AI Chat Service** (`src/lib/geminiChat.ts`) - Handles communication with Gemini API
3. **AI Chat Dialog Component** (`src/components/AIChatDialog.tsx`) - Beautiful chat UI
4. **Login Page Updated** - Added chat button with message icon
5. **Environment Variables** - Added to `.env` and `.env.example`

## Configuration Steps

### 1. Get Gemini API Key
1. Visit [Google AI Studio](https://aistudio.google.com/apikey)
2. Click "Create API Key"
3. Copy your API key

### 2. Update Environment Variables
Open `.env` file and replace:
```
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```
with your actual API key:
```
VITE_GEMINI_API_KEY=AIza_your_actual_key_here
```

### 3. Restart Development Server
```bash
npm run dev
```

## Features

### Chat Button on Login Page
- Located at the bottom-right corner of the login page
- Always accessible before login
- Click to open the AI chat dialog

### AI Chat Features
- **Persistent Conversation** - Context is maintained throughout the chat session
- **Message History** - Both user and assistant messages are displayed
- **Auto-scroll** - Chat automatically scrolls to latest messages
- **Keyboard Support** - Press Enter to send messages (Shift+Enter for new line)
- **Loading Indicator** - Shows when AI is thinking
- **Error Handling** - Graceful error messages if API fails
- **Session Cleanup** - History is cleared when dialog closes

## File Structure

```
src/
├── lib/
│   └── geminiChat.ts          # Gemini API service
├── components/
│   └── AIChatDialog.tsx       # Chat UI component
└── pages/
    └── Login.tsx              # Updated with chat button
```

## Usage

### For Users
1. Go to login page
2. Click the circular chat button (bottom-right)
3. Type your message
4. Press Enter or click Send button
5. Receive AI responses

### For Developers

#### Using Chat Service
```typescript
import { sendMessage, initializeChat, clearConversationHistory } from "@/lib/geminiChat";

// Initialize new chat
initializeChat();

// Send a message
const response = await sendMessage("What events are available?");

// Clear history when done
clearConversationHistory();
```

#### Customizing Chat Dialog
Edit `src/components/AIChatDialog.tsx` to:
- Change system prompt
- Modify styling
- Add new features

## Troubleshooting

### Issue: "Failed to get response from AI"
**Solution:** 
- Verify VITE_GEMINI_API_KEY is set correctly in `.env`
- Check API key is active in [Google Cloud Console](https://console.cloud.google.com)
- Ensure you have remaining API quota

### Issue: Chat button not appearing
**Solution:**
- Clear browser cache (Ctrl+Shift+Del)
- Restart dev server: `npm run dev`
- Check browser console for errors (F12)

### Issue: API key not loading
**Solution:**
- Make sure `.env` file exists in root directory
- Restart dev server after editing `.env`
- Key must be prefixed with `VITE_` to be accessible in frontend

## Adding Chat to Other Pages

To add the chat button to other pages:

```typescript
import { useState } from "react";
import { AIChatDialog } from "@/components/AIChatDialog";
import { Button } from "@/components/ui/button";
import { MessageCircle } from "lucide-react";

export default function MyPage() {
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <div>
      {/* Your page content */}
      
      {/* Chat Button */}
      <Button
        onClick={() => setChatOpen(true)}
        className="fixed bottom-6 right-6 rounded-full h-14 w-14 p-0 shadow-lg bg-gradient-primary hover:opacity-90"
      >
        <MessageCircle className="h-6 w-6" />
      </Button>

      {/* Chat Dialog */}
      <AIChatDialog open={chatOpen} onOpenChange={setChatOpen} />
    </div>
  );
}
```

## API Limits & Pricing

Google Generative AI (Gemini) offers:
- **Free tier**: Generous usage limits
- **Rate limits**: 60 requests per minute for free tier
- **Pricing**: Check [pricing page](https://ai.google.dev/pricing) for details

## Security Notes

- Never commit `.env` files with actual API keys to version control
- API key is exposed in browser (frontend), this is acceptable for Gemini API
- Consider implementing rate limiting on your backend if needed
- The key in this project is already visible, consider rotating it

## Next Steps (Optional)

1. **Custom Prompts**: Modify greeting message in `AIChatDialog.tsx`
2. **User Context**: Pass user data to AI for personalized responses
3. **Backend Integration**: Send chat history to backend for logging
4. **Streaming**: Use streaming responses for faster perceived performance
5. **Analytics**: Track which questions users ask most

## Support

For issues:
1. Check [Google AI Documentation](https://ai.google.dev/docs)
2. Review error messages in browser console (F12)
3. Test API key at [Google AI Studio](https://aistudio.google.com)
