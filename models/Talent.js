import mongoose from 'mongoose';

const talentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required']
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        match: [/\S+@\S+\.\S+/, 'Please use a valid email address']
    },
    contact: {
        type: String,
        required: [true, 'Contact number is required']
    },
    notice_period: {
        type: String,
        required: [true, 'Notice period is required'],
        enum: {
            values: ["immediate", "1_month", "45_days", "3_months"],
            message: '{VALUE} is not a valid notice period'
        }
    },
    resume_path: {
        type: String,
        required: true
    },
    resume_filename: {
        type: String,
        required: true
    }
}, {
    timestamps: true
});

const Talent = mongoose.model('Talent', talentSchema);

export default Talent;