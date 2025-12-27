import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Button,
  Divider,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Card,
  CardContent,
  CardHeader,
  Avatar,
  IconButton,
  Tooltip,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import {
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Home as HomeIcon,
  Event as EventIcon,
  Male as MaleIcon,
  Female as FemaleIcon,
  Transgender as TransgenderIcon,
  Bloodtype as BloodtypeIcon,
  MedicalServices as MedicalServicesIcon,
  Allergy as AllergyIcon,
  Edit as EditIcon,
  ArrowBack as ArrowBackIcon,
  LocalHospital as DoctorIcon,
  LocalPharmacy as MedicationIcon,
  Receipt as BillingIcon,
  Note as NoteIcon,
} from '@mui/icons-material';
import { useSnackbar } from 'notistack';

function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`patient-tabpanel-${index}`}
      aria-labelledby={`patient-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

function a11yProps(index) {
  return {
    id: `patient-tab-${index}`,
    'aria-controls': `patient-tabpanel-${index}`,
  };
}

const PatientDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const [patient, setPatient] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  useEffect(() => {
    const fetchPatient = async () => {
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Mock data
        const mockPatient = {
          id: id,
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@example.com',
          phone: '+1234567890',
          dateOfBirth: '1985-05-15',
          age: 38,
          gender: 'Male',
          bloodGroup: 'A+',
          address: '123 Main St, New York, NY 10001',
          city: 'New York',
          state: 'NY',
          postalCode: '10001',
          emergencyContact: {
            name: 'Jane Doe',
            relationship: 'Spouse',
            phone: '+1987654321',
          },
          medicalHistory: [
            'Hypertension (Diagnosed 2018)',
            'Type 2 Diabetes (Diagnosed 2020)',
            'Appendectomy (2015)'
          ],
          allergies: ['Penicillin', 'Peanuts', 'Dust Mites'],
          medications: [
            { id: 1, name: 'Lisinopril', dosage: '10mg', frequency: 'Once daily', startDate: '2020-01-15' },
            { id: 2, name: 'Metformin', dosage: '500mg', frequency: 'Twice daily', startDate: '2020-03-22' }
          ],
          appointments: [
            { id: 1, date: '2023-06-15', time: '10:00 AM', doctor: 'Dr. Sarah Johnson', reason: 'Routine Checkup', status: 'Completed' },
            { id: 2, date: '2023-07-20', time: '2:30 PM', doctor: 'Dr. Michael Chen', reason: 'Follow-up', status: 'Scheduled' },
            { id: 3, date: '2023-08-10', time: '11:15 AM', doctor: 'Dr. Emily Wilson', reason: 'Annual Physical', status: 'Scheduled' }
          ],
          labResults: [
            { id: 1, testName: 'Complete Blood Count', date: '2023-05-10', status: 'Completed', result: 'Normal' },
            { id: 2, testName: 'Lipid Panel', date: '2023-05-10', status: 'Completed', result: 'High Cholesterol' },
            { id: 3, testName: 'A1C Test', date: '2023-05-10', status: 'Completed', result: '6.2%' }
          ],
          billing: [
            { id: 1, date: '2023-06-15', description: 'Consultation', amount: 150, status: 'Paid' },
            { id: 2, date: '2023-05-10', description: 'Lab Tests', amount: 320, status: 'Pending' },
            { id: 3, date: '2023-04-05', description: 'Medication Refill', amount: 45, status: 'Paid' }
          ]
        };
        
        setPatient(mockPatient);
      } catch (error) {
        enqueueSnackbar('Failed to load patient details', { variant: 'error' });
        navigate('/patients');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPatient();
  }, [id, navigate, enqueueSnackbar]);

  const handleEdit = () => {
    navigate(`/patients/edit/${id}`);
  };

  const handleBack = () => {
    navigate('/patients');
  };

  const getGenderIcon = (gender) => {
    switch (gender?.toLowerCase()) {
      case 'male':
        return <MaleIcon color="primary" />;
      case 'female':
        return <FemaleIcon color="secondary" />;
      default:
        return <TransgenderIcon />;
    }
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  if (isLoading) {
    return <div>Loading patient details...</div>;
  }

  if (!patient) {
    return <div>Patient not found</div>;
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Tooltip title="Back to patients">
            <IconButton onClick={handleBack} sx={{ mr: 1 }}>
              <ArrowBackIcon />
            </IconButton>
          </Tooltip>
          <Typography variant="h4" component="h1">
            {patient.firstName} {patient.lastName}
          </Typography>
          <Chip
            label={`ID: ${patient.id}`}
            size="small"
            variant="outlined"
            sx={{ ml: 2 }}
          />
        </Box>
        <Button
          variant="contained"
          color="primary"
          startIcon={<EditIcon />}
          onClick={handleEdit}
        >
          Edit Patient
        </Button>
      </Box>

      {/* Patient Summary */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Avatar
                sx={{
                  width: 120,
                  height: 120,
                  margin: '0 auto 16px',
                  bgcolor: 'primary.main',
                  fontSize: '3rem',
                }}
              >
                {patient.firstName[0]}{patient.lastName[0]}
              </Avatar>
              <Typography variant="h5" component="div" gutterBottom>
                {patient.firstName} {patient.lastName}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 1 }}>
                {getGenderIcon(patient.gender)}
                <Typography variant="body2" color="text.secondary" sx={{ ml: 1, mr: 2 }}>
                  {patient.gender}, {patient.age} years
                </Typography>
                <BloodtypeIcon fontSize="small" color="error" />
                <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                  {patient.bloodGroup || 'N/A'}
                </Typography>
              </Box>
              
              <List dense>
                <ListItem>
                  <ListItemIcon>
                    <EventIcon color="action" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Date of Birth"
                    secondary={formatDate(patient.dateOfBirth)}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <EmailIcon color="action" />
                  </ListItemIcon>
                  <ListItemText primary="Email" secondary={patient.email} />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <PhoneIcon color="action" />
                  </ListItemIcon>
                  <ListItemText primary="Phone" secondary={patient.phone} />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <HomeIcon color="action" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Address" 
                    secondary={
                      <>
                        <div>{patient.address}</div>
                        <div>{patient.city}, {patient.state} {patient.postalCode}</div>
                      </>
                    } 
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>

          {/* Emergency Contact */}
          <Card sx={{ mt: 3 }}>
            <CardHeader
              title="Emergency Contact"
              titleTypographyProps={{ variant: 'h6' }}
            />
            <CardContent>
              <List dense>
                <ListItem>
                  <ListItemText
                    primary={patient.emergencyContact?.name}
                    secondary={patient.emergencyContact?.relationship}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <PhoneIcon color="action" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Contact Number"
                    secondary={patient.emergencyContact?.phone}
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Main Content */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ width: '100%', mb: 2 }}>
            <Tabs
              value={tabValue}
              onChange={handleTabChange}
              aria-label="patient details tabs"
              variant="scrollable"
              scrollButtons="auto"
            >
              <Tab label="Overview" icon={<PersonIcon />} {...a11yProps(0)} />
              <Tab label="Medical History" icon={<MedicalServicesIcon />} {...a11yProps(1)} />
              <Tab label="Appointments" icon={<EventIcon />} {...a11yProps(2)} />
              <Tab label="Medications" icon={<MedicationIcon />} {...a11yProps(3)} />
              <Tab label="Lab Results" icon={<NoteIcon />} {...a11yProps(4)} />
              <Tab label="Billing" icon={<BillingIcon />} {...a11yProps(5)} />
            </Tabs>

            {/* Overview Tab */}
            <TabPanel value={tabValue} index={0}>
              <Grid container spacing={3}>
                {/* Medical History Summary */}
                <Grid item xs={12} md={6}>
                  <Card>
                    <CardHeader
                      title="Medical History"
                      titleTypographyProps={{ variant: 'h6' }}
                      action={
                        <Button size="small" color="primary">
                          View All
                        </Button>
                      }
                    />
                    <CardContent>
                      {patient.medicalHistory?.length > 0 ? (
                        <List dense>
                          {patient.medicalHistory.slice(0, 3).map((item, index) => (
                            <ListItem key={index}>
                              <ListItemIcon>
                                <MedicalServicesIcon color="action" />
                              </ListItemIcon>
                              <ListItemText primary={item} />
                            </ListItem>
                          ))}
                          {patient.medicalHistory.length > 3 && (
                            <Typography variant="body2" color="primary" sx={{ mt: 1, textAlign: 'right' }}>
                              +{patient.medicalHistory.length - 3} more
                            </Typography>
                          )}
                        </List>
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          No medical history recorded
                        </Typography>
                      )}
                    </CardContent>
                  </Card>
                </Grid>

                {/* Allergies */}
                <Grid item xs={12} md={6}>
                  <Card>
                    <CardHeader
                      title="Allergies"
                      titleTypographyProps={{ variant: 'h6' }}
                    />
                    <CardContent>
                      {patient.allergies?.length > 0 ? (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                          {patient.allergies.map((allergy, index) => (
                            <Chip
                              key={index}
                              icon={<AllergyIcon />}
                              label={allergy}
                              color="error"
                              variant="outlined"
                            />
                          ))}
                        </Box>
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          No known allergies
                        </Typography>
                      )}
                    </CardContent>
                  </Card>
                </Grid>

                {/* Upcoming Appointments */}
                <Grid item xs={12}>
                  <Card>
                    <CardHeader
                      title="Upcoming Appointments"
                      titleTypographyProps={{ variant: 'h6' }}
                      action={
                        <Button size="small" color="primary">
                          View All
                        </Button>
                      }
                    />
                    <CardContent>
                      {patient.appointments?.filter(a => a.status === 'Scheduled').length > 0 ? (
                        <TableContainer>
                          <Table size="small">
                            <TableHead>
                              <TableRow>
                                <TableCell>Date & Time</TableCell>
                                <TableCell>Doctor</TableCell>
                                <TableCell>Reason</TableCell>
                                <TableCell>Status</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {patient.appointments
                                .filter(a => a.status === 'Scheduled')
                                .slice(0, 3)
                                .map((appt) => (
                                  <TableRow key={appt.id} hover>
                                    <TableCell>
                                      <div>{formatDate(appt.date)}</div>
                                      <div style={{ color: 'text.secondary' }}>{appt.time}</div>
                                    </TableCell>
                                    <TableCell>{appt.doctor}</TableCell>
                                    <TableCell>{appt.reason}</TableCell>
                                    <TableCell>
                                      <Chip
                                        label={appt.status}
                                        color="primary"
                                        size="small"
                                        variant="outlined"
                                      />
                                    </TableCell>
                                  </TableRow>
                                ))}
                            </TableBody>
                          </Table>
                        </TableContainer>
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          No upcoming appointments
                        </Typography>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </TabPanel>

            {/* Medical History Tab */}
            <TabPanel value={tabValue} index={1}>
              <Card>
                <CardHeader
                  title="Medical History"
                  titleTypographyProps={{ variant: 'h6' }}
                />
                <CardContent>
                  {patient.medicalHistory?.length > 0 ? (
                    <List>
                      {patient.medicalHistory.map((item, index) => (
                        <ListItem key={index} divider>
                          <ListItemIcon>
                            <MedicalServicesIcon color="primary" />
                          </ListItemIcon>
                          <ListItemText 
                            primary={item} 
                            primaryTypographyProps={{ variant: 'body1' }}
                          />
                        </ListItem>
                      ))}
                    </List>
                  ) : (
                    <Typography variant="body1" color="text.secondary" align="center" sx={{ py: 4 }}>
                      No medical history recorded
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </TabPanel>

            {/* Appointments Tab */}
            <TabPanel value={tabValue} index={2}>
              <Card>
                <CardHeader
                  title="Appointments"
                  titleTypographyProps={{ variant: 'h6' }}
                  action={
                    <Button variant="contained" color="primary" size="small">
                      New Appointment
                    </Button>
                  }
                />
                <CardContent>
                  {patient.appointments?.length > 0 ? (
                    <TableContainer>
                      <Table>
                        <TableHead>
                          <TableRow>
                            <TableCell>Date & Time</TableCell>
                            <TableCell>Doctor</TableCell>
                            <TableCell>Reason</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Actions</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {patient.appointments.map((appt) => (
                            <TableRow key={appt.id} hover>
                              <TableCell>
                                <div>{formatDate(appt.date)}</div>
                                <div style={{ color: 'text.secondary' }}>{appt.time}</div>
                              </TableCell>
                              <TableCell>{appt.doctor}</TableCell>
                              <TableCell>{appt.reason}</TableCell>
                              <TableCell>
                                <Chip
                                  label={appt.status}
                                  color={appt.status === 'Scheduled' ? 'primary' : 'default'}
                                  size="small"
                                  variant="outlined"
                                />
                              </TableCell>
                              <TableCell>
                                <Button size="small" color="primary">
                                  View
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  ) : (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                      <Typography variant="body1" color="text.secondary" gutterBottom>
                        No appointments found
                      </Typography>
                      <Button variant="contained" color="primary">
                        Schedule an Appointment
                      </Button>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </TabPanel>

            {/* Medications Tab */}
            <TabPanel value={tabValue} index={3}>
              <Card>
                <CardHeader
                  title="Current Medications"
                  titleTypographyProps={{ variant: 'h6' }}
                  action={
                    <Button variant="contained" color="primary" size="small">
                      Prescribe New
                    </Button>
                  }
                />
                <CardContent>
                  {patient.medications?.length > 0 ? (
                    <TableContainer>
                      <Table>
                        <TableHead>
                          <TableRow>
                            <TableCell>Medication</TableCell>
                            <TableCell>Dosage</TableCell>
                            <TableCell>Frequency</TableCell>
                            <TableCell>Start Date</TableCell>
                            <TableCell>Status</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {patient.medications.map((med) => (
                            <TableRow key={med.id} hover>
                              <TableCell>
                                <Typography fontWeight="medium">{med.name}</Typography>
                              </TableCell>
                              <TableCell>{med.dosage}</TableCell>
                              <TableCell>{med.frequency}</TableCell>
                              <TableCell>{formatDate(med.startDate)}</TableCell>
                              <TableCell>
                                <Chip
                                  label="Active"
                                  color="success"
                                  size="small"
                                  variant="outlined"
                                />
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  ) : (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                      <Typography variant="body1" color="text.secondary" gutterBottom>
                        No current medications
                      </Typography>
                      <Button variant="contained" color="primary">
                        Prescribe Medication
                      </Button>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </TabPanel>

            {/* Lab Results Tab */}
            <TabPanel value={tabValue} index={4}>
              <Card>
                <CardHeader
                  title="Lab Results"
                  titleTypographyProps={{ variant: 'h6' }}
                  action={
                    <Button variant="contained" color="primary" size="small">
                      Order Test
                    </Button>
                  }
                />
                <CardContent>
                  {patient.labResults?.length > 0 ? (
                    <TableContainer>
                      <Table>
                        <TableHead>
                          <TableRow>
                            <TableCell>Test Name</TableCell>
                            <TableCell>Date</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Result</TableCell>
                            <TableCell>Actions</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {patient.labResults.map((test) => (
                            <TableRow key={test.id} hover>
                              <TableCell>{test.testName}</TableCell>
                              <TableCell>{formatDate(test.date)}</TableCell>
                              <TableCell>
                                <Chip
                                  label={test.status}
                                  color={test.status === 'Completed' ? 'success' : 'default'}
                                  size="small"
                                />
                              </TableCell>
                              <TableCell>
                                {test.result}
                              </TableCell>
                              <TableCell>
                                <Button size="small" color="primary">
                                  View
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  ) : (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                      <Typography variant="body1" color="text.secondary" gutterBottom>
                        No lab results found
                      </Typography>
                      <Button variant="contained" color="primary">
                        Order Lab Test
                      </Button>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </TabPanel>

            {/* Billing Tab */}
            <TabPanel value={tabValue} index={5}>
              <Card>
                <CardHeader
                  title="Billing"
                  titleTypographyProps={{ variant: 'h6' }}
                  action={
                    <Button variant="contained" color="primary" size="small">
                      Create Invoice
                    </Button>
                  }
                />
                <CardContent>
                  {patient.billing?.length > 0 ? (
                    <TableContainer>
                      <Table>
                        <TableHead>
                          <TableRow>
                            <TableCell>Date</TableCell>
                            <TableCell>Description</TableCell>
                            <TableCell align="right">Amount</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Actions</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {patient.billing.map((bill) => (
                            <TableRow key={bill.id} hover>
                              <TableCell>{formatDate(bill.date)}</TableCell>
                              <TableCell>{bill.description}</TableCell>
                              <TableCell align="right">${bill.amount.toFixed(2)}</TableCell>
                              <TableCell>
                                <Chip
                                  label={bill.status}
                                  color={bill.status === 'Paid' ? 'success' : 'default'}
                                  size="small"
                                />
                              </TableCell>
                              <TableCell>
                                <Button size="small" color="primary">
                                  View
                                </Button>
                                {bill.status === 'Pending' && (
                                  <Button size="small" color="primary" sx={{ ml: 1 }}>
                                    Pay Now
                                  </Button>
                                )}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  ) : (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                      <Typography variant="body1" color="text.secondary">
                        No billing records found
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </TabPanel>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default PatientDetail;
