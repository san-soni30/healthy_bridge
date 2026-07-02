const express = require('express');
const router = express.Router();

const { protect, isAdmin, isClient} = require('../middlewares/authMiddleware');
// const{ bookAppointment, getAllAppointments, getMyAppointments, updateAppointment, createOrder, verifyPayment, joinMeeting, deleteAppointment } = require('../controllers/appointmentController');
const {
  bookAppointment,
  getAllAppointments,
  getMyAppointments,
  updateAppointment,
  joinMeeting,
  deleteAppointment,
  createOrder,
  verifyPayment
} = require('../controllers/appointmentController');


router.post('/book', protect, isClient, bookAppointment);

router.get('/all', protect, isAdmin, getAllAppointments);
router.get('/my', protect, isClient, getMyAppointments);
router.patch('/status/:id', protect, isAdmin, updateAppointment);
router.delete('/:id', protect, isAdmin, deleteAppointment);
router.get('/meet/:token', protect, joinMeeting);
router.post("/create-order", protect, isClient, createOrder);
router.post("/verify-payment", protect, isClient, verifyPayment);
module.exports = router;


