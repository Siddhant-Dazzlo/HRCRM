# HR CRM System - Dual-Portal Solution

A comprehensive, production-ready HR CRM system with two synchronized portals for HR firms. Built with HTML, Bootstrap, and vanilla JavaScript, featuring real-time data synchronization between Admin Portal and Employee Portal.

## 🚀 Features

### Admin Portal
- **Master Dashboard & Analytics**: System-wide KPI monitoring, revenue analytics, employee productivity tracking
- **Complete Data Management**: Full CRUD operations on all entities (clients, candidates, jobs, users)
- **Employee Management & Monitoring**: User account creation, role assignment, performance tracking
- **Advanced Reporting & Export**: Cross-employee performance reports, financial reporting, custom report builder
- **System Administration**: Database management, security settings, integration management

### Employee Portal
- **Personal Dashboard**: Individual performance metrics, assigned tasks, personal pipeline
- **Client & Candidate Management**: View and edit assigned clients/candidates only
- **Job & Placement Workflow**: Manage assigned job openings, candidate matching, interview coordination
- **Task & Activity Management**: Personal task list, activity logging, follow-up scheduling
- **Personal Reporting**: Individual performance reports, goal tracking, commission statements

### Real-time Synchronization
- **Cross-portal Data Sync**: Real-time updates between portals using localStorage events
- **Conflict Resolution**: Automatic conflict detection and resolution mechanisms
- **Change Tracking**: Version control and audit trails
- **Offline Capability**: Sync queue for offline operations

## 🏗️ System Architecture

```
HR CRM System
├── index.html (Login Page)
├── admin/
│   └── index.html (Admin Portal)
├── employee/
│   └── index.html (Employee Portal)
└── assets/
    ├── css/
    │   ├── main.css
    │   ├── admin.css
    │   └── employee.css
    └── js/
        ├── core/
        │   ├── data.js (Shared Data Layer)
        │   ├── auth.js (Authentication)
        │   └── sync.js (Real-time Sync)
        ├── admin/
        │   ├── main.js
        │   ├── dashboard.js
        │   └── employees.js
        ├── employee/
        │   ├── main.js
        │   ├── dashboard.js
        │   └── clients.js
        └── login.js
```

## 🚀 Getting Started

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- No server required - runs entirely in the browser

### Installation
1. Clone or download the project files
2. Open `index.html` in your web browser
3. Use the demo accounts to test the system

### Demo Accounts
- **Admin Portal**: 
  - Email: `admin@hrcrm.com`
  - Password: `admin123`
- **Employee Portal**: 
  - Email: `employee@hrcrm.com`
  - Password: `emp123`

## 📊 Demo Data

The system comes pre-loaded with realistic demo data including:
- 2 user accounts (admin and employee)
- 1 employee record
- 2 client companies
- 3 candidate profiles
- 2 job openings
- 1 completed placement
- 2 active tasks
- Sample activities and notifications

## 🔧 Technical Implementation

### Shared Data Layer
- **localStorage-based**: All data stored locally in browser
- **Event-driven**: Real-time updates using custom events
- **Validation**: Built-in data validation and business rules
- **Conflict Resolution**: Multiple strategies (last-write-wins, merge, manual)

### Authentication & Authorization
- **Role-based Access**: Admin and Employee roles with different permissions
- **Session Management**: Automatic session timeout and renewal
- **Security**: Password validation and access control

### Real-time Synchronization
- **Cross-tab Communication**: Updates propagate across browser tabs
- **Change Detection**: Automatic conflict detection
- **Sync Queue**: Offline capability with queued changes
- **Notifications**: Real-time notifications between portals

## 🎯 Key Features Demonstrated

### Cross-Portal Functionality
1. **Login with different roles** shows appropriate portal
2. **Admin can monitor employee activities** in real-time
3. **Employee changes sync immediately** to admin view
4. **Role-based data access** (employees see only assigned data)
5. **Real-time notifications** between portals
6. **Conflict resolution** when both portals edit same data
7. **Performance tracking** across both portals

### Data Synchronization
- Changes made in one portal appear instantly in the other
- Conflict resolution handles concurrent edits
- Offline changes are queued and synced when online
- Audit trail tracks all changes and activities

### User Experience
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Professional UI**: Clean, modern interface with Bootstrap
- **Intuitive Navigation**: Easy-to-use sidebar navigation
- **Real-time Feedback**: Instant notifications and updates

## 🔒 Security Features

- **Role-based Access Control**: Users can only access their assigned data
- **Session Management**: Automatic logout after inactivity
- **Data Validation**: Input validation and sanitization
- **Audit Logging**: Complete activity tracking

## 📱 Responsive Design

- **Mobile-first**: Optimized for mobile devices
- **Tablet Support**: Full functionality on tablets
- **Desktop Enhanced**: Rich features for desktop users
- **Cross-browser**: Compatible with all modern browsers

## 🚀 Performance

- **Fast Loading**: Optimized JavaScript and CSS
- **Efficient Sync**: Minimal data transfer for updates
- **Caching**: Smart caching for better performance
- **Offline Support**: Works without internet connection

## 🧪 Testing

### Manual Testing Scenarios
1. **Login Flow**: Test both admin and employee login
2. **Data Sync**: Make changes in one portal, verify in other
3. **Role Permissions**: Verify employees can't access admin features
4. **Real-time Updates**: Test notifications and live updates
5. **Conflict Resolution**: Edit same data in both portals
6. **Offline Mode**: Test offline functionality and sync

### Browser Compatibility
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 🔮 Future Enhancements

- **Server Integration**: Connect to backend API
- **Advanced Analytics**: More detailed reporting and charts
- **Email Integration**: Send emails directly from the system
- **Calendar Integration**: Sync with Google Calendar/Outlook
- **Mobile App**: Native mobile applications
- **Advanced Search**: Full-text search across all data
- **Bulk Operations**: Mass import/export functionality

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For support and questions, please contact the development team.

---

**Built with ❤️ for HR professionals**

