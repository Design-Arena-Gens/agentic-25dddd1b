'use client'

import { useState, useEffect, useRef } from 'react'
import { format } from 'date-fns'

interface Message {
  id: string
  text: string
  sender: 'user' | 'contact' | 'bot'
  timestamp: Date
  isAutoReply?: boolean
}

interface Contact {
  id: string
  name: string
  avatar: string
  lastMessage: string
  timestamp: Date
  unread: number
}

export default function Home() {
  const [isAway, setIsAway] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [inputText, setInputText] = useState('')
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null)
  const [contacts] = useState<Contact[]>([
    {
      id: '1',
      name: 'John Smith',
      avatar: '👨',
      lastMessage: 'Hey, are you there?',
      timestamp: new Date(),
      unread: 2
    },
    {
      id: '2',
      name: 'Sarah Johnson',
      avatar: '👩',
      lastMessage: 'Thanks for the help!',
      timestamp: new Date(Date.now() - 3600000),
      unread: 0
    },
    {
      id: '3',
      name: 'Mike Brown',
      avatar: '👨‍💼',
      lastMessage: 'See you tomorrow',
      timestamp: new Date(Date.now() - 7200000),
      unread: 1
    }
  ])
  const [userMessages, setUserMessages] = useState<string[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const [isTraining, setIsTraining] = useState(false)

  useEffect(() => {
    if (selectedContact?.id === '1') {
      setMessages([
        {
          id: '1',
          text: 'Hey! How are you doing?',
          sender: 'contact',
          timestamp: new Date(Date.now() - 300000)
        },
        {
          id: '2',
          text: 'I\'m good! Just working on some projects. What about you?',
          sender: 'user',
          timestamp: new Date(Date.now() - 240000)
        },
        {
          id: '3',
          text: 'Same here! Can you help me with something?',
          sender: 'contact',
          timestamp: new Date(Date.now() - 180000)
        },
        {
          id: '4',
          text: 'Sure thing! What do you need?',
          sender: 'user',
          timestamp: new Date(Date.now() - 120000)
        }
      ])
    }
  }, [selectedContact])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const analyzeUserStyle = (userMsgs: string[]) => {
    const avgLength = userMsgs.reduce((sum, msg) => sum + msg.length, 0) / userMsgs.length
    const hasEmojis = userMsgs.some(msg => /[\u{1F300}-\u{1F9FF}]/u.test(msg))
    const hasPunctuation = userMsgs.some(msg => /[!?]/.test(msg))
    const casual = userMsgs.some(msg => /\b(yeah|yup|nah|gonna|wanna|kinda)\b/i.test(msg))

    return {
      avgLength,
      hasEmojis,
      hasPunctuation,
      casual
    }
  }

  const generateBotReply = async (incomingMessage: string, context: Message[]) => {
    const userStyle = analyzeUserStyle(userMessages.length > 0 ? userMessages : [
      'I\'m good! Just working on some projects. What about you?',
      'Sure thing! What do you need?',
      'Yeah, I can help with that!',
      'No problem, let me know if you need anything else 😊'
    ])

    const recentContext = context.slice(-4).map(m => `${m.sender}: ${m.text}`).join('\n')

    try {
      const response = await fetch('/api/generate-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          incomingMessage,
          context: recentContext,
          userStyle
        })
      })

      const data = await response.json()
      return data.reply
    } catch (error) {
      // Fallback to rule-based generation
      let reply = ''

      if (incomingMessage.toLowerCase().includes('how are you') || incomingMessage.toLowerCase().includes('how r u')) {
        reply = userStyle.casual ? "I'm good! Kinda busy rn tho" : "I'm doing well, thank you! A bit busy at the moment"
      } else if (incomingMessage.toLowerCase().includes('help') || incomingMessage.toLowerCase().includes('question')) {
        reply = "I'm away right now but I'll get back to you soon!"
      } else if (incomingMessage.toLowerCase().includes('urgent')) {
        reply = "I'm not available at the moment, but I'll respond as soon as I can!"
      } else {
        const responses = [
          "Hey! I'm away right now but I'll reply when I'm back",
          "Not available at the moment, will get back to you soon",
          "I'm busy right now, catch you later!"
        ]
        reply = responses[Math.floor(Math.random() * responses.length)]
      }

      if (userStyle.hasEmojis) {
        const emojis = ['👍', '😊', '✌️', '🙏']
        reply += ' ' + emojis[Math.floor(Math.random() * emojis.length)]
      }

      return reply
    }
  }

  const handleSendMessage = async () => {
    if (!inputText.trim() || !selectedContact) return

    const newMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: 'user',
      timestamp: new Date()
    }

    setMessages(prev => [...prev, newMessage])
    setUserMessages(prev => [...prev, inputText])
    setInputText('')

    // Simulate contact reply after a delay
    setTimeout(async () => {
      const contactReplies = [
        "Thanks for getting back to me!",
        "Hey, are you there?",
        "Can you help me with something urgent?",
        "How are you doing today?",
        "Quick question for you"
      ]

      const contactMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: contactReplies[Math.floor(Math.random() * contactReplies.length)],
        sender: 'contact',
        timestamp: new Date()
      }

      setMessages(prev => [...prev, contactMessage])

      // Auto-reply if away mode is on
      if (isAway) {
        setIsTraining(true)
        setTimeout(async () => {
          const botReplyText = await generateBotReply(contactMessage.text, [...messages, newMessage, contactMessage])

          const botMessage: Message = {
            id: (Date.now() + 2).toString(),
            text: botReplyText,
            sender: 'bot',
            timestamp: new Date(),
            isAutoReply: true
          }

          setMessages(prev => [...prev, botMessage])
          setIsTraining(false)
        }, 2000)
      }
    }, 3000)
  }

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-1/3 bg-white border-r flex flex-col">
        {/* Header */}
        <div className="bg-[#008069] text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center text-2xl">
              😊
            </div>
            <span className="font-semibold">My Chats</span>
          </div>
          <div className="flex gap-2">
            <button className="p-2 hover:bg-[#007560] rounded-full transition-colors">
              ⚙️
            </button>
          </div>
        </div>

        {/* Away Mode Toggle */}
        <div className="p-4 bg-yellow-50 border-b border-yellow-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-lg">{isAway ? '🌙' : '✅'}</span>
              <span className="font-medium text-sm">
                {isAway ? 'Away Mode: ON' : 'Away Mode: OFF'}
              </span>
            </div>
            <button
              onClick={() => setIsAway(!isAway)}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                isAway ? 'bg-[#008069]' : 'bg-gray-300'
              }`}
            >
              <div
                className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                  isAway ? 'translate-x-6' : ''
                }`}
              />
            </button>
          </div>
          <p className="text-xs text-gray-600 mt-1">
            {isAway ? 'Bot will auto-reply using your style' : 'Bot will not respond'}
          </p>
        </div>

        {/* Contacts List */}
        <div className="flex-1 overflow-y-auto scrollbar-hide">
          {contacts.map(contact => (
            <div
              key={contact.id}
              onClick={() => setSelectedContact(contact)}
              className={`p-4 border-b cursor-pointer hover:bg-gray-50 transition-colors ${
                selectedContact?.id === contact.id ? 'bg-gray-100' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center text-2xl">
                  {contact.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline">
                    <h3 className="font-semibold text-sm truncate">{contact.name}</h3>
                    <span className="text-xs text-gray-500">
                      {format(contact.timestamp, 'HH:mm')}
                    </span>
                  </div>
                  <div className="flex justify-between items-center mt-1">
                    <p className="text-sm text-gray-600 truncate">{contact.lastMessage}</p>
                    {contact.unread > 0 && (
                      <span className="bg-[#008069] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                        {contact.unread}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedContact ? (
          <>
            {/* Chat Header */}
            <div className="bg-[#008069] text-white p-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center text-2xl">
                {selectedContact.avatar}
              </div>
              <div className="flex-1">
                <h2 className="font-semibold">{selectedContact.name}</h2>
                <p className="text-xs text-gray-200">online</p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 bg-[#efeae2] scrollbar-hide">
              <div className="max-w-4xl mx-auto space-y-3">
                {messages.map(message => (
                  <div
                    key={message.id}
                    className={`flex ${message.sender === 'user' || message.sender === 'bot' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[70%] rounded-lg px-4 py-2 shadow ${
                        message.sender === 'user'
                          ? 'bg-[#d9fdd3]'
                          : message.sender === 'bot'
                          ? 'bg-[#e3f2fd] border-2 border-blue-300'
                          : 'bg-white'
                      }`}
                    >
                      {message.isAutoReply && (
                        <div className="text-xs text-blue-600 font-semibold mb-1 flex items-center gap-1">
                          🤖 Auto-Reply
                        </div>
                      )}
                      <p className="text-sm">{message.text}</p>
                      <span className="text-xs text-gray-500 mt-1 block text-right">
                        {format(message.timestamp, 'HH:mm')}
                      </span>
                    </div>
                  </div>
                ))}
                {isTraining && (
                  <div className="flex justify-end">
                    <div className="max-w-[70%] rounded-lg px-4 py-2 shadow bg-[#e3f2fd] border-2 border-blue-300">
                      <div className="text-xs text-blue-600 font-semibold mb-1">
                        🤖 Analyzing your style...
                      </div>
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Input Area */}
            <div className="bg-[#f0f0f0] p-4">
              <div className="max-w-4xl mx-auto flex items-center gap-2">
                <button className="p-2 hover:bg-gray-200 rounded-full transition-colors">
                  😊
                </button>
                <button className="p-2 hover:bg-gray-200 rounded-full transition-colors">
                  📎
                </button>
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Type a message"
                  className="flex-1 px-4 py-2 rounded-full border-none focus:outline-none focus:ring-2 focus:ring-[#008069]"
                />
                <button
                  onClick={handleSendMessage}
                  className="bg-[#008069] text-white p-3 rounded-full hover:bg-[#007560] transition-colors"
                >
                  ➤
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-[#efeae2]">
            <div className="text-center">
              <div className="text-6xl mb-4">💬</div>
              <h2 className="text-2xl font-semibold text-gray-700 mb-2">WhatsApp Auto-Reply Bot</h2>
              <p className="text-gray-500">Select a chat to start messaging</p>
              <p className="text-sm text-gray-400 mt-4">Turn on Away Mode to enable auto-replies</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
