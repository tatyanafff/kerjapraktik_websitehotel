const express = require('express')
const cors = require('cors')
const { MongoClient, ObjectId } = require('mongodb')
const fs = require('fs')
const path = require('path')
const nodemailer = require('nodemailer')
require('dotenv').config()

const app = express()
const port = 5000

app.use(cors())
app.use(express.json({ limit: '50mb' }))

const crypto = require('crypto')
const tls = require('tls')

const mongoOptions = {
  tls: true,
  tlsAllowInvalidCertificates: true,
  tlsAllowInvalidHostnames: true,
}

const client = new MongoClient(process.env.MONGODB_URI, mongoOptions)

let bookingsCollection
let isConnected = false
const MOCK_DB_FILE = path.join(__dirname, 'mock_db.json')

function getMockData() {
  if (!fs.existsSync(MOCK_DB_FILE)) return []
  try {
    return JSON.parse(fs.readFileSync(MOCK_DB_FILE, 'utf-8'))
  } catch (e) {
    return []
  }
}

function saveMockData(data) {
  fs.writeFileSync(MOCK_DB_FILE, JSON.stringify(data, null, 2))
}

async function connectDB() {
  try {
    console.log('Mencoba connect ke MongoDB Atlas...')
    await client.connect()
    const database = client.db('hotel_booking')
    bookingsCollection = database.collection('bookings')
    isConnected = true
    console.log('[OK] Berhasil connect ke MongoDB Atlas')
  } catch (error) {
    isConnected = false
    console.error('[WARN] Gagal connect ke MongoDB:', error.message)
    console.log('[INFO] Menggunakan Mock DB lokal (mock_db.json) untuk demo...')
  }
}

connectDB()

app.get('/', (req, res) => {
  res.json({ 
    status: 'online', 
    database: isConnected ? 'connected' : 'mock_mode (local file)',
    message: 'Backend Hotel Sriwidjaja jalan' 
  })
})

let transporter;

async function setupTransporter() {
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    })
    console.log('[OK] SMTP diatur menggunakan Gmail (berdasarkan .env)')
  } else {
    console.log('[INFO] EMAIL_USER tidak diatur di .env. Membuat akun Ethereal (Testing)...')
    const testAccount = await nodemailer.createTestAccount()
    transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false, 
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    })
    process.env.EMAIL_USER = testAccount.user 
    console.log('[OK] Ethereal SMTP siap digunakan. Link preview akan muncul setelah email dikirim.')
  }
}
setupTransporter()

async function sendBookingEmail(bookingData) {

  const formatRupiah = (angka) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(angka)
  }

  const mailOptions = {
    from: `"Hotel Sriwidjaja" <${process.env.EMAIL_USER}>`,
    to: bookingData.email,
    subject: `Konfirmasi Reservasi Hotel Sriwidjaja - ${bookingData._id}`,
    text: `Reservasi Anda di Hotel Sriwidjaja berhasil dibuat.

Detail Reservasi:
- Nama Pelanggan: ${bookingData.nama}
- Kode booking: ${bookingData._id}
- Tanggal reservasi: ${bookingData.checkin} s.d. ${bookingData.checkout}
- Tipe Kamar: ${bookingData.tipe_kamar}
- Jumlah Malam: ${bookingData.nights} malam
- Total Harga: ${formatRupiah(bookingData.totalPrice)}
- Status Reservasi: ${bookingData.status === 'pending' ? 'Menunggu Pembayaran/Konfirmasi' : bookingData.status}

${bookingData.permintaan_khusus ? `Detail tambahan pemesanan: ${bookingData.permintaan_khusus}\n` : ''}
Terima kasih telah memesan kamar di Hotel Sriwidjaja!`
  }

  try {
    const info = await transporter.sendMail(mailOptions)
    console.log(`[OK] Email konfirmasi berhasil dikirim ke ${bookingData.email}`)

    if (info.messageId && nodemailer.getTestMessageUrl(info)) {
      console.log(`[PREVIEW] Lihat email konfirmasi: ${nodemailer.getTestMessageUrl(info)}`)
    }
  } catch (error) {
    console.error(`[ERROR] Gagal mengirim email ke ${bookingData.email}:`, error)
  }
}

app.post('/api/bookings', async (req, res) => {
  try {
    const bookingData = {
      nama: req.body.nama,
      email: req.body.email,
      no_hp: req.body.no_hp,
      tipe_kamar: req.body.tipe_kamar,
      roomSlug: req.body.roomSlug || '',
      checkin: req.body.checkin,
      checkout: req.body.checkout,
      nights: req.body.nights || 0,
      totalPrice: req.body.totalPrice || 0,
      status: 'pending',
      payment_method: req.body.payment_method || 'kasir',
      payment_status: req.body.payment_method === 'kasir' ? 'pay_at_cashier' : 'pending',
      payment_proof: null,
      permintaan_khusus: req.body.permintaan_khusus || '',
      alasan_tolak: '',
      created_at: new Date()
    }

    let insertedId
    if (isConnected && bookingsCollection) {
      const result = await bookingsCollection.insertOne(bookingData)
      insertedId = result.insertedId
    } else {

      const data = getMockData()
      insertedId = new ObjectId().toString()
      bookingData._id = insertedId
      data.push(bookingData)
      saveMockData(data)
    }

    sendBookingEmail({ ...bookingData, _id: insertedId })

    res.json({
      message: 'Booking berhasil disimpan',
      bookingId: insertedId,
      data: { insertedId }
    })
  } catch (error) {
    console.error('Error saving booking:', error)
    res.status(500).json({
      message: 'Booking gagal disimpan',
      error: error.message
    })
  }
})

app.get('/api/bookings', async (req, res) => {
  try {
    let bookings
    if (isConnected && bookingsCollection) {
      bookings = await bookingsCollection.find().sort({ created_at: -1 }).toArray()
    } else {
      bookings = getMockData().sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    }

    const mapped = bookings.map(b => ({
      id: b._id.toString(),
      _id: b._id.toString(),
      nama: b.nama || "-",
      email: b.email || "-",
      no_hp: b.no_hp || "-",
      tipe_kamar: b.tipe_kamar || "-",
      roomSlug: b.roomSlug || "-",
      checkin: b.checkin || "-",
      checkout: b.checkout || "-",
      nights: b.nights || 0,
      totalPrice: b.totalPrice || 0,
      payment_method: b.payment_method || "qris",
      payment_status: b.payment_status || "pending",
      payment_proof: b.payment_proof || null,
      permintaan_khusus: b.permintaan_khusus || "",
      alasan_tolak: b.alasan_tolak || "",
      status: b.status || "pending",
      created_at: b.created_at,
      guestName: b.nama || "-",
      guestPhone: b.no_hp || "-",
      roomName: b.tipe_kamar || "-",
      checkIn: b.checkin || "-",
      checkOut: b.checkout || "-",
      bookingStatus: b.status || "pending"
    }))

    res.json(mapped)
  } catch (error) {
    console.error('Error getting bookings:', error)
    res.status(500).json({
      message: 'Gagal mengambil data booking',
      error: error.message
    })
  }
})

app.post('/api/send-reset-password', async (req, res) => {
  try {
    const { email, resetLink } = req.body

    const mailOptions = {
      from: `"Hotel Sriwidjaja" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `Permintaan Reset Password - Hotel Sriwidjaja`,
      text: `Permintaan Reset Password

Seseorang telah meminta reset password untuk akun Hotel Sriwidjaja Anda.
Silakan klik link berikut untuk membuat password baru:
${resetLink}

Jika Anda tidak memintanya, abaikan email ini. Link ini akan kedaluwarsa dalam 1 jam.`
    }

    const info = await transporter.sendMail(mailOptions)
    console.log(`[OK] Email reset password berhasil dikirim ke ${email}`)
    if (info.messageId && nodemailer.getTestMessageUrl(info)) {
      console.log(`[PREVIEW] Lihat email reset password: ${nodemailer.getTestMessageUrl(info)}`)
    }
    res.json({ message: 'Email reset password berhasil dikirim' })
  } catch (error) {
    console.error(`[ERROR] Gagal mengirim email reset:`, error)
    res.status(500).json({ message: 'Gagal mengirim email reset password', error: error.message })
  }
})

app.patch('/api/bookings/:id/payment-status', async (req, res) => {
  try {
    const id = req.params.id
    const paymentStatus = req.body.payment_status
    const alasanTolak = req.body.alasan_tolak

    if (isConnected && bookingsCollection) {
      const updateData = { payment_status: paymentStatus }
      if (paymentStatus === 'confirmed') updateData.status = 'confirmed'
      if (paymentStatus === 'rejected') updateData.status = 'rejected'
      if (alasanTolak !== undefined) updateData.alasan_tolak = alasanTolak
      await bookingsCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updateData }
      )
    } else {
      const data = getMockData()
      const idx = data.findIndex(b => b._id.toString() === id)
      if (idx >= 0) {
        data[idx].payment_status = paymentStatus
        if (paymentStatus === 'confirmed') data[idx].status = 'confirmed'
        if (paymentStatus === 'rejected') data[idx].status = 'rejected'
        if (alasanTolak !== undefined) data[idx].alasan_tolak = alasanTolak
        saveMockData(data)
      }
    }

    res.json({ message: 'Status pembayaran berhasil diubah' })
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengubah status pembayaran', error: error.message })
  }
})

app.patch('/api/bookings/:id', async (req, res) => {
  try {
    const id = req.params.id
    const statusBaru = req.body.status
    const alasanTolak = req.body.alasan_tolak

    if (isConnected && bookingsCollection) {
      const updateData = { status: statusBaru }
      if (alasanTolak !== undefined) updateData.alasan_tolak = alasanTolak
      await bookingsCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updateData }
      )
    } else {
      const data = getMockData()
      const idx = data.findIndex(b => b._id.toString() === id)
      if (idx >= 0) {
        data[idx].status = statusBaru
        if (alasanTolak !== undefined) data[idx].alasan_tolak = alasanTolak
        saveMockData(data)
      }
    }

    res.json({ message: 'Status booking berhasil diubah' })
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengubah status booking', error: error.message })
  }
})

app.patch('/api/bookings/:id/payment-proof', async (req, res) => {
  try {
    const id = req.params.id
    const paymentProof = req.body.payment_proof

    if (isConnected && bookingsCollection) {
      await bookingsCollection.updateOne(
        { _id: new ObjectId(id) },
        { 
          $set: { 
            payment_proof: paymentProof,
            payment_status: 'waiting_confirmation'
          } 
        }
      )
    } else {
      const data = getMockData()
      const idx = data.findIndex(b => b._id.toString() === id)
      if (idx >= 0) {
        data[idx].payment_proof = paymentProof
        data[idx].payment_status = 'waiting_confirmation'
        saveMockData(data)
      }
    }

    res.json({ message: 'Bukti pembayaran berhasil dikirim' })
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengirim bukti pembayaran', error: error.message })
  }
})

app.delete('/api/bookings/reset', async (req, res) => {
  try {
    if (isConnected && bookingsCollection) {
      const result = await bookingsCollection.deleteMany({})
      res.json({ message: `Semua data booking berhasil dihapus`, deleted: result.deletedCount })
    } else {
      saveMockData([])
      res.json({ message: 'Semua data booking berhasil dihapus', deleted: 0 })
    }
  } catch (error) {
    console.error('Error reset bookings:', error)
    res.status(500).json({ message: 'Gagal mereset data booking', error: error.message })
  }
})

app.listen(port, () => {
  console.log(`Server jalan di http://localhost:${port}`)
})