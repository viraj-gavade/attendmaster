import mongoose, { Document, Schema } from 'mongoose';

// Subject interface and schema
export interface ISubject extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  name: string;
  totalLectures: number;
  attendedLectures: number;
  createdAt: Date;
  updatedAt: Date;
}

const subjectSchema = new Schema<ISubject>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    totalLectures: {
      type: Number,
      required: true,
      min: 0,
      default: 0
    },
    attendedLectures: {
      type: Number,
      required: true,
      min: 0,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

// Create compound index for unique subject name per user
subjectSchema.index({ userId: 1, name: 1 }, { unique: true });

// Add validation to ensure attended lectures don't exceed total lectures
subjectSchema.pre('save', function() {
  if (this.attendedLectures > this.totalLectures) {
    throw new Error('Attended lectures cannot exceed total lectures');
  }
});

// Attendance Record interface and schema
export interface IAttendanceRecord extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  subjectId: mongoose.Types.ObjectId;
  date: Date;
  status: 'present' | 'absent' | 'no-class';
  createdAt: Date;
  updatedAt: Date;
}

const attendanceRecordSchema = new Schema<IAttendanceRecord>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    subjectId: {
      type: Schema.Types.ObjectId,
      ref: 'Subject',
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    status: {
      type: String,
      enum: ['present', 'absent', 'no-class'],
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Ensure one record per user per subject per day
attendanceRecordSchema.index({ userId: 1, subjectId: 1, date: 1 }, { unique: true });

// User interface and schema for authentication
export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  email: string;
  name: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    passwordHash: {
      type: String,
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Export models
export const Subject = mongoose.models.Subject || mongoose.model<ISubject>('Subject', subjectSchema);
export const AttendanceRecord = mongoose.models.AttendanceRecord || mongoose.model<IAttendanceRecord>('AttendanceRecord', attendanceRecordSchema);
export const User = mongoose.models.User || mongoose.model<IUser>('User', userSchema);