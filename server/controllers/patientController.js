const Patient = require('../models/Patient');
const AuditLog = require('../models/AuditLog');
const User = require('../models/User');

exports.getAllPatients = async (req, res) => {
  try {
    const patients = await Patient.find().populate({
      path: 'userId',
      select: 'firstName lastName email'
    });
    
    // Format for frontend
    const formatted = patients.map(p => ({
      ...p._doc,
      full_name: p.userId ? `${p.userId.firstName} ${p.userId.lastName}` : 'Unknown',
      email: p.userId?.email || 'N/A'
    }));

    res.json({ success: true, data: formatted });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getAllPatients = async (req, res) => {
  try {
    const patients = await Patient.find({}).populate('userId', 'firstName lastName email role');
    res.json(patients);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getPatientProfileMe = async (req, res) => {
  try {
    const patient = await Patient.findOne({ userId: req.user.userId })
      .populate('userId', 'firstName lastName email role');
    if (!patient) return res.status(404).json({ message: 'Patient profile not found' });
    res.json(patient);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getPatientProfile = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Authorization: Patient can only view own profile; Doctor/Admin can view any
    if (req.user.role === 'patient' && req.user.userId !== id) {
      return res.status(403).json({ success: false, message: "Unauthorized access" });
    }

    const patient = await Patient.findOne({ $or: [{ _id: id }, { userId: id }] })
      .populate('userId', 'firstName lastName email role');
    if (!patient) return res.status(404).json({ success: false, message: "Patient not found" });

    await AuditLog.create({
      userId: req.user.userId,
      ipAddress: req.ip || '127.0.0.1',
      action: 'READ_PATIENT_PROFILE',
      resourcePath: `/api/patients/${id}`,
      details: `Viewed patient profile ${id}`
    });

    res.json({ success: true, data: patient });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updatePatientProfile = async (req, res) => {
  try {
    const { id } = req.params;

    if (req.user.role === 'patient' && req.user.userId !== id) {
      return res.status(403).json({ success: false, message: "Unauthorized access" });
    }

    const patient = await Patient.findOneAndUpdate(
      { $or: [{ _id: id }, { userId: id }] },
      req.body,
      { new: true }
    ).populate('userId', 'firstName lastName email');

    await AuditLog.create({
      userId: req.user.userId,
      ipAddress: req.ip || '127.0.0.1',
      action: 'UPDATE_PATIENT_PROFILE',
      resourcePath: `/api/patients/${id}`,
      details: `Updated patient profile ${id}`
    });

    res.json({ success: true, data: patient });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
