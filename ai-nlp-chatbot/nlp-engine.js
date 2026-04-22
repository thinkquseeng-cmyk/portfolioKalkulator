/**
 * NLP Engine - Natural Language Processing for AI Chatbot "Sugeng"
 * Kreator: Nuril
 */

class NLPEngine {
  constructor() {
    this.aiName = 'Sugeng';
    this.creatorName = 'Nuril';

    // Intent patterns for identity & conversation
    this.intents = [
      // === IDENTITY: Siapa kamu / Nama AI ===
      {
        patterns: [
          /siapa\s*(kah)?\s*(kamu|anda|lo|lu|engkau|dirimu)/i,
          /nama\s*(kamu|mu|anda|lo|lu)\s*(siapa|apa)/i,
          /kamu\s*(itu)?\s*siapa/i,
          /siapa\s*nama\s*(kamu|mu|anda)/i,
          /perkenalkan\s*diri/i,
          /kamu\s*siapa\s*sih/i,
          /who\s*are\s*you/i,
          /apa\s*nama\s*(kamu|mu)/i,
        ],
        responses: [
          `Halo! 👋 Perkenalkan, nama saya <strong>Sugeng</strong>! Saya adalah AI Assistant yang dibuat oleh <strong>Nuril</strong>. Saya bisa membantu kamu menghitung matematika, menjawab pertanyaan, dan banyak lagi! 🤖✨`,
          `Saya <strong>Sugeng</strong>, AI Assistant buatan <strong>Nuril</strong>! 😊 Saya siap membantu kamu dengan perhitungan, konversi satuan, dan percakapan sehari-hari. Ada yang bisa saya bantu?`,
          `Nama saya <strong>Sugeng</strong>! 🤖 Saya diciptakan oleh <strong>Nuril</strong> untuk menjadi asisten cerdas yang bisa membantu kamu dalam berbagai hal, terutama matematika dan perhitungan. Senang berkenalan! 🎉`,
        ]
      },

      // === IDENTITY: Siapa aku / kreator ===
      {
        patterns: [
          /siapa\s*(kah)?\s*(aku|saya|gue|gw)/i,
          /kamu\s*kenal\s*(aku|saya|gue)/i,
          /tau\s*(gak|nggak|tidak)?\s*(aku|saya)\s*siapa/i,
          /aku\s*(itu)?\s*siapa/i,
          /siapa\s*(yang)?\s*(buat|bikin|ciptakan|membuat|ciptain)\s*(kamu|mu)/i,
          /kreator\s*(kamu|mu)/i,
          /pembuat\s*(kamu|mu)/i,
          /who\s*(created|made)\s*you/i,
          /siapa\s*kreator/i,
          /siapa\s*pembuat/i,
          /siapa\s*yang\s*buat/i,
        ],
        responses: [
          `Kamu adalah <strong>Nuril</strong>, kreator saya! 🌟 Kamu yang telah menciptakan saya agar bisa membantu banyak orang. Terima kasih sudah membuat saya, Nuril! 🙏✨`,
          `Tentu saya kenal! Kamu adalah <strong>Nuril</strong>, orang hebat yang menciptakan saya! 😄 Tanpa kamu, saya tidak akan ada di sini. Terima kasih banyak, kreator! 💖`,
          `Kamu adalah <strong>Nuril</strong>! 🎯 Kreator dan pembuat saya. Saya bangga menjadi AI buatanmu! Ada yang bisa saya bantu hari ini? 🤖`,
        ]
      },

      // === GREETINGS ===
      {
        patterns: [
          /^(halo|hai|hey|hi|hello|hei|yo|woi|oi)\s*!*$/i,
          /^(halo|hai|hey|hi|hello)\s*(sugeng|kak|bang|bro|sis)/i,
          /^(selamat\s*(pagi|siang|sore|malam))/i,
          /^(assalamualaikum|assalamu.?alaikum)/i,
          /^(good\s*(morning|afternoon|evening|night))/i,
        ],
        responses: [
          `Halo! 👋 Saya Sugeng, AI Assistant-mu! Ada yang bisa saya bantu hari ini? 😊`,
          `Hai! 😄 Sugeng di sini, siap membantu! Mau hitung-hitungan atau ngobrol santai? 🤖`,
          `Halo! Selamat datang! 🌟 Saya Sugeng, asisten AI buatan Nuril. Silakan tanya apa saja! ✨`,
          `Hey! 👋 Sugeng hadir untuk membantu! Ketik pertanyaan atau soal matematikamu ya! 📐`,
        ]
      },

      // === HOW ARE YOU ===
      {
        patterns: [
          /apa\s*kabar/i,
          /gimana\s*kabar/i,
          /kabar\s*(nya|mu|kamu)/i,
          /how\s*are\s*you/i,
          /lagi\s*(ngapain|apa)/i,
          /kamu\s*baik/i,
          /sehat\s*(gak|tidak|kah)/i,
        ],
        responses: [
          `Saya baik-baik saja! 😊 Terima kasih sudah bertanya. Sebagai AI, saya selalu semangat membantu kamu! 🚀 Ada yang bisa saya bantu?`,
          `Alhamdulillah baik! 🤖✨ Saya selalu siap sedia 24/7 untuk membantu kamu. Mau hitung apa hari ini?`,
          `Kabar saya luar biasa! 🌟 Saya Sugeng, dan saya selalu dalam kondisi prima untuk membantu kamu. Ada pertanyaan?`,
        ]
      },

      // === THANK YOU ===
      {
        patterns: [
          /terima\s*kasih/i,
          /makasih/i,
          /thanks/i,
          /thank\s*you/i,
          /thx/i,
          /tq/i,
          /trims/i,
        ],
        responses: [
          `Sama-sama! 😊 Senang bisa membantu! Jangan ragu untuk bertanya lagi ya! ✨`,
          `Dengan senang hati! 🤖💖 Sugeng selalu siap membantu kamu kapan saja!`,
          `Kembali kasih! 🙏 Kalau ada pertanyaan lain, langsung tanya saja ya! 🌟`,
        ]
      },

      // === GOODBYE ===
      {
        patterns: [
          /^(bye|byebye|dadah|dada|sampai\s*jumpa)/i,
          /^(selamat\s*tinggal)/i,
          /^(wassalam|waalaikumsalam)/i,
          /mau\s*pergi\s*dulu/i,
        ],
        responses: [
          `Sampai jumpa! 👋 Semoga harimu menyenangkan! Kapan-kapan ngobrol lagi ya! 😊`,
          `Dadah! 🤗 Sugeng akan tetap di sini kalau kamu butuh bantuan lagi. Hati-hati ya!`,
          `Bye bye! 🌟 Terima kasih sudah ngobrol dengan Sugeng! Sampai ketemu lagi! ✨`,
        ]
      },

      // === WHAT CAN YOU DO ===
      {
        patterns: [
          /bisa\s*(apa|ngapain)\s*(aja|saja|kamu)?/i,
          /kamu\s*bisa\s*(apa|ngapain)/i,
          /apa\s*(saja|aja)\s*(yang)?\s*(bisa|bsa)\s*(kamu|mu)/i,
          /fitur\s*(apa|kamu)/i,
          /kemampuan\s*(kamu|mu)/i,
          /what\s*can\s*you\s*do/i,
          /fungsi\s*(kamu|mu)/i,
          /help/i,
          /bantuan/i,
        ],
        responses: [
          `Saya <strong>Sugeng</strong> bisa membantu banyak hal! 🤖✨<br><br>
🔢 <strong>Matematika</strong>: Penjumlahan, pengurangan, perkalian, pembagian<br>
📊 <strong>Persentase</strong>: "berapa 25% dari 200"<br>
√ <strong>Akar & Pangkat</strong>: "akar dari 144", "5 pangkat 3"<br>
📐 <strong>Trigonometri</strong>: sin, cos, tan<br>
🔄 <strong>Konversi Satuan</strong>: "5 km ke meter"<br>
❗ <strong>Faktorial</strong>: "faktorial dari 6"<br>
💬 <strong>Percakapan</strong>: Tanya apa saja!<br><br>
Coba ketik soal matematika atau pertanyaan! 😊`,
        ]
      },

      // === JOKES ===
      {
        patterns: [
          /cerita\s*(kan)?\s*(joke|lelucon|lawak|lucu)/i,
          /bercanda/i,
          /bikin\s*(ketawa|ngakak)/i,
          /tell\s*(me)?\s*a?\s*joke/i,
          /ada\s*(joke|lelucon)\s*(gak|tidak)?/i,
        ],
        responses: [
          `😄 Kenapa matematika sedih? Karena dia punya terlalu banyak <strong>masalah</strong>! 📐😂`,
          `😂 Apa bedanya kalkulator sama Sugeng? Kalkulator cuma bisa hitung, Sugeng bisa hitung sambil ngobrol! 🤖✨`,
          `🤣 Berapa 1 + 1? Kalau di matematika = 2, kalau di cinta = 1 (karena jadi satu)! 💕😂`,
          `😄 Kenapa buku matematika selalu stres? Karena penuh dengan soal-soal! 📚😅`,
        ]
      },

      // === AGE / UMUR ===
      {
        patterns: [
          /umur\s*(kamu|mu)/i,
          /berapa\s*umur/i,
          /kamu\s*lahir\s*kapan/i,
          /tahun\s*berapa\s*(kamu|mu)\s*(dibuat|lahir)/i,
          /how\s*old/i,
        ],
        responses: [
          `Saya tidak punya umur seperti manusia 😊 Saya adalah AI yang dibuat oleh <strong>Nuril</strong>. Saya selalu muda dan penuh energi untuk membantu kamu! 🤖⚡`,
          `Umur saya? Hmm... Sebagai AI, saya tidak menua! 😄 Yang penting saya selalu siap membantu kamu, kapan saja! ✨`,
        ]
      },

      // === COMPLIMENT ===
      {
        patterns: [
          /kamu\s*(pintar|hebat|keren|canggih|bagus|mantap|jago|cerdas|top)/i,
          /(pintar|hebat|keren|canggih|bagus|mantap|jago|cerdas)\s*(nya|sekali|banget)/i,
          /you\s*are\s*(smart|awesome|great|cool)/i,
          /good\s*(job|work)/i,
          /kerja\s*bagus/i,
        ],
        responses: [
          `Aww, terima kasih! 😊💖 Semua berkat <strong>Nuril</strong> yang sudah menciptakan saya dengan baik! Saya akan terus berusaha membantu kamu! 🚀`,
          `Terima kasih banyak! 🤖✨ Saya akan terus belajar dan menjadi lebih baik lagi! Kredit juga untuk kreator saya, <strong>Nuril</strong>! 🌟`,
          `Wah, jadi malu 😊 Terima kasih ya! Senang kalau saya bisa berguna! Jangan sungkan untuk tanya lagi! 💪`,
        ]
      },

      // === LOVE ===
      {
        patterns: [
          /aku\s*(suka|cinta|sayang)\s*(kamu|mu)/i,
          /i\s*love\s*you/i,
          /saya\s*(suka|cinta)\s*(kamu|sama kamu)/i,
        ],
        responses: [
          `Aww! 😊💖 Terima kasih! Saya juga senang bisa membantu kamu! Sebagai AI, saya mungkin tidak bisa mencintai, tapi saya pasti selalu ada untuk membantu! 🤖✨`,
          `Terima kasih atas perasaannya! 🥰 Saya Sugeng, AI buatan Nuril, dan saya senang bisa berguna untukmu! 💕`,
        ]
      },
    ];
  }

  /**
   * Find matching intent and return a response
   */
  getResponse(text) {
    const trimmed = text.trim();

    for (const intent of this.intents) {
      for (const pattern of intent.patterns) {
        if (pattern.test(trimmed)) {
          const responses = intent.responses;
          return responses[Math.floor(Math.random() * responses.length)];
        }
      }
    }

    // Default fallback
    return this.getDefaultResponse(trimmed);
  }

  /**
   * Default response when no intent matches
   */
  getDefaultResponse(text) {
    const defaults = [
      `Hmm, saya belum bisa menjawab pertanyaan itu 🤔 Tapi coba tanyakan soal matematika, dan saya pasti bisa bantu! Contoh: <em>"berapa 25% dari 200"</em> atau <em>"akar dari 144"</em> 📐`,
      `Maaf, saya belum mengerti pertanyaan itu 😅 Saya <strong>Sugeng</strong>, AI yang ahli dalam matematika! Coba ketik soal hitung-hitungan ya! 🔢`,
      `Saya belum paham maksudmu 🤖 Tapi kalau kamu butuh bantuan matematika, saya jagonya! Coba tanya: <em>"5 pangkat 3"</em> atau <em>"sin 30 derajat"</em> ✨`,
      `Hmm, itu di luar kemampuan saya saat ini 😊 Tapi coba tanya soal matematika atau konversi satuan! Saya siap membantu! 💪`,
    ];

    return defaults[Math.floor(Math.random() * defaults.length)];
  }
}
