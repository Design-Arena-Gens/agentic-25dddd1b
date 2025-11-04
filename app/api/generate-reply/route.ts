import { NextResponse } from 'next/server'

interface UserStyle {
  avgLength: number
  hasEmojis: boolean
  hasPunctuation: boolean
  casual: boolean
}

export async function POST(request: Request) {
  try {
    const { incomingMessage, context, userStyle } = await request.json() as {
      incomingMessage: string
      context: string
      userStyle: UserStyle
    }

    // Analyze incoming message to generate appropriate response
    const lowerMsg = incomingMessage.toLowerCase()
    let reply = ''

    // Pattern matching for common queries
    if (lowerMsg.includes('how are you') || lowerMsg.includes('how r u') || lowerMsg.includes('wassup') || lowerMsg.includes('what\'s up')) {
      const responses = userStyle.casual
        ? ["I'm good! Kinda busy rn tho", "Hey! Doing alright, just caught up with stuff", "Pretty good! Just swamped at the moment"]
        : ["I'm doing well, thank you! A bit busy at the moment", "I'm fine, thanks for asking! Currently occupied", "Doing well! Just busy with some things right now"]
      reply = responses[Math.floor(Math.random() * responses.length)]
    }
    else if (lowerMsg.includes('help') || lowerMsg.includes('question') || lowerMsg.includes('ask')) {
      const responses = userStyle.casual
        ? ["I'm away rn but I'll help you when I'm back!", "Can't help right now but hit me up later!", "Away at the moment, but I got you when I return!"]
        : ["I'm away right now but I'll help you as soon as I can", "I'm not available at the moment, but I'll assist you when I return", "Currently away, but I'll get back to you soon"]
      reply = responses[Math.floor(Math.random() * responses.length)]
    }
    else if (lowerMsg.includes('urgent') || lowerMsg.includes('important') || lowerMsg.includes('emergency')) {
      const responses = userStyle.casual
        ? ["This is urgent? I'll get back to you ASAP!", "Got it, I'll respond as soon as I can!", "Noted! Will reach out soon"]
        : ["I understand this is urgent. I'll respond as soon as possible", "I'm not available right now, but I'll get back to you promptly", "Noted. I'll respond as soon as I can"]
      reply = responses[Math.floor(Math.random() * responses.length)]
    }
    else if (lowerMsg.includes('when') && (lowerMsg.includes('back') || lowerMsg.includes('available') || lowerMsg.includes('free'))) {
      const responses = userStyle.casual
        ? ["Should be back in a bit!", "Give me like an hour or so", "Not sure exactly, but soon!"]
        : ["I should be available soon", "I'll be back within the hour", "I'll return shortly"]
      reply = responses[Math.floor(Math.random() * responses.length)]
    }
    else if (lowerMsg.includes('thanks') || lowerMsg.includes('thank you') || lowerMsg.includes('thx')) {
      const responses = userStyle.casual
        ? ["No problem!", "Anytime!", "You got it!", "For sure!"]
        : ["You're welcome!", "Happy to help!", "My pleasure!", "Anytime!"]
      reply = responses[Math.floor(Math.random() * responses.length)]
    }
    else if (lowerMsg.includes('ok') || lowerMsg.includes('okay') || lowerMsg.includes('cool') || lowerMsg.includes('alright')) {
      const responses = userStyle.casual
        ? ["Cool!", "Sounds good!", "Alright!", "👍"]
        : ["Understood", "Sounds good", "Alright", "Okay"]
      reply = responses[Math.floor(Math.random() * responses.length)]
    }
    else if (lowerMsg.includes('bye') || lowerMsg.includes('see you') || lowerMsg.includes('talk later')) {
      const responses = userStyle.casual
        ? ["Catch you later!", "See ya!", "Later!", "Peace!"]
        : ["Talk to you soon!", "See you later!", "Goodbye!", "Take care!"]
      reply = responses[Math.floor(Math.random() * responses.length)]
    }
    else {
      // Generic away message
      const responses = userStyle.casual
        ? [
            "Hey! I'm away rn but I'll get back to you soon",
            "Not around at the moment, will reply later!",
            "I'm busy right now, catch you later!",
            "Away for a bit, talk soon!"
          ]
        : [
            "I'm away right now but I'll reply when I'm back",
            "Not available at the moment, will get back to you soon",
            "I'm currently unavailable, but I'll respond shortly",
            "Away at the moment, I'll reply when I return"
          ]
      reply = responses[Math.floor(Math.random() * responses.length)]
    }

    // Add emojis based on user style
    if (userStyle.hasEmojis && !reply.match(/[\u{1F300}-\u{1F9FF}]/u)) {
      const emojis = ['👍', '😊', '✌️', '🙏', '😄', '👋']
      reply += ' ' + emojis[Math.floor(Math.random() * emojis.length)]
    }

    // Adjust length if needed (user writes longer messages)
    if (userStyle.avgLength > 50 && reply.length < 40) {
      const extensions = [
        " I'll make sure to respond when I'm available!",
        " Thanks for reaching out!",
        " I appreciate your patience!",
        " Looking forward to chatting when I'm back!"
      ]
      reply += extensions[Math.floor(Math.random() * extensions.length)]
    }

    return NextResponse.json({ reply })
  } catch (error) {
    console.error('Error generating reply:', error)
    return NextResponse.json(
      { error: 'Failed to generate reply' },
      { status: 500 }
    )
  }
}
