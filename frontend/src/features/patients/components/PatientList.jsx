import React, { useState, useEffect, useMemo } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Tooltip,
  TextField,
  InputAdornment,
  Box,
  Typography,
  Button,
  TablePagination,
  TableSortLabel,
  Chip,
  Menu,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
  CircularProgress,
  Fade,
  Avatar,
  alpha
} from '@mui/material';
import {
  Search as SearchIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  Add as AddIcon,
  FilterList as FilterListIcon,
  MoreVert as MoreVertIcon,
  Refresh as RefreshIcon,
  PersonAdd as PersonAddIcon,
  ImportExport as ImportExportIcon,
  Download as DownloadIcon,
  FilterAlt as FilterAltIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { format, parseISO, isBefore, subYears } from 'date-fns';
import { visuallyHidden } from '@mui/utils';

const PatientList = () => {
  const [patients, setPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [order, setOrder] = useState('asc');
  const [orderBy, setOrderBy] = useState('name');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [statusFilter, setStatusFilter] = useState('All');
  const [genderFilter, setGenderFilter] = useState('All');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [filterMenuAnchor, setFilterMenuAnchor] = useState(null);
  const [actionMenuAnchor, setActionMenuAnchor] = useState(null);
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  
  // Head cells for the table
  const headCells = [
    { id: 'name', numeric: false, disablePadding: true, label: 'Patient Name' },
    { id: 'contact', numeric: false, disablePadding: false, label: 'Contact Info' },
    { id: 'age', numeric: true, disablePadding: false, label: 'Age' },
    { id: 'gender', numeric: false, disablePadding: false, label: 'Gender' },
    { id: 'bloodType', numeric: false, disablePadding: false, label: 'Blood Type' },
    { id: 'status', numeric: false, disablePadding: false, label: 'Status' },
    { id: 'lastVisit', numeric: false, disablePadding: false, label: 'Last Visit' },
    { id: 'actions', numeric: false, disablePadding: false, label: 'Actions' },
  ];
  
  // Status chip colors
  const statusColors = {
    Active: 'success',
    Inactive: 'default',
    Pending: 'warning',
    Blocked: 'error'
  };

  // Function to create mock patient data
  const createMockPatients = () => {
    const mockData = [];
    const firstNames = ['John', 'Jane', 'Michael', 'Emily', 'David', 'Sarah', 'Robert', 'Lisa', 'William', 'Emma'];
    const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Miller', 'Davis', 'Garcia', 'Rodriguez', 'Wilson'];
    const genders = ['Male', 'Female', 'Other'];
    const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    const statuses = ['Active', 'Inactive', 'Pending', 'Blocked'];
    
    for (let i = 1; i <= 50; i++) {
      const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
      const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
      const gender = genders[Math.floor(Math.random() * genders.length)];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const bloodType = bloodTypes[Math.floor(Math.random() * bloodTypes.length)];
      
      // Generate random date of birth between 18 and 90 years ago
      const birthYear = new Date().getFullYear() - Math.floor(Math.random() * (90 - 18 + 1)) - 18;
      const birthMonth = Math.floor(Math.random() * 12) + 1;
      const birthDay = Math.floor(Math.random() * 28) + 1;
      const dateOfBirth = `${birthYear}-${birthMonth.toString().padStart(2, '0')}-${birthDay.toString().padStart(2, '0')}`;
      
      mockData.push({
        id: i.toString(),
        firstName,
        lastName,
        email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`,
        phone: `+1${Math.floor(2000000000 + Math.random() * 8000000000)}`,
        dateOfBirth,
        gender,
        bloodType,
        status,
        lastVisit: new Date(Date.now() - Math.floor(Math.random() * 365) * 24 * 60 * 60 * 1000).toISOString(),
        registrationDate: new Date(Date.now() - Math.floor(Math.random() * 3 * 365) * 24 * 60 * 60 * 1000).toISOString(),
        address: `${Math.floor(Math.random() * 1000) + 1} ${['Oak', 'Maple', 'Pine', 'Cedar', 'Elm'][Math.floor(Math.random() * 5)]} St.`,
        city: ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix'][Math.floor(Math.random() * 5)],
        state: ['NY', 'CA', 'IL', 'TX', 'AZ'][Math.floor(Math.random() * 5)],
        zipCode: Math.floor(10000 + Math.random() * 90000).toString(),
        insuranceProvider: ['Aetna', 'Blue Cross', 'Cigna', 'UnitedHealth', 'Humana'][Math.floor(Math.random() * 5)],
        insuranceId: `INS${Math.floor(10000000 + Math.random() * 90000000)}`,
        primaryCarePhysician: `Dr. ${lastNames[Math.floor(Math.random() * lastNames.length)]}`,
      });
    }
    
    return mockData;
  };

  // Fetch patients data
  useEffect(() => {
    const fetchPatients = async () => {
      try {
        setIsLoading(true);
        // Simulate API call with loading
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Use mock data for now
        const mockPatients = createMockPatients();
        setPatients(mockPatients);
        setFilteredPatients(mockPatients);
      } catch (error) {
        console.error('Error fetching patients:', error);
        enqueueSnackbar('Failed to load patients', { variant: 'error' });
      } finally {
        setIsLoading(false);
      }
    };

    fetchPatients();
  }, [enqueueSnackbar]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  // Filter and sort patients
  const filteredPatients = useMemo(() => {
    let result = [...patients];
    
    // Apply search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      result = result.filter(patient => 
        patient.firstName.toLowerCase().includes(searchLower) ||
        patient.lastName.toLowerCase().includes(searchLower) ||
        patient.email.toLowerCase().includes(searchLower) ||
        patient.phone.includes(searchTerm) ||
        patient.insuranceId?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply status filter
    if (statusFilter !== 'All') {
      result = result.filter(patient => patient.status === statusFilter);
    }
    
    // Apply gender filter
    if (genderFilter !== 'All') {
      result = result.filter(patient => patient.gender === genderFilter);
    }
    
    // Apply sorting
    return stableSort(result, getComparator(order, orderBy));
  }, [patients, searchTerm, statusFilter, genderFilter, order, orderBy]);
  
  // Stable sort function
  function stableSort(array, comparator) {
    const stabilizedThis = array.map((el, index) => [el, index]);
    stabilizedThis.sort((a, b) => {
      const order = comparator(a[0], b[0]);
      if (order !== 0) return order;
      return a[1] - b[1];
    });
    return stabilizedThis.map((el) => el[0]);
  }
  
  // Comparator function for sorting
  function getComparator(order, orderBy) {
    return order === 'desc'
      ? (a, b) => descendingComparator(a, b, orderBy)
      : (a, b) => -descendingComparator(a, b, orderBy);
  }
  
  function descendingComparator(a, b, orderBy) {
    if (orderBy === 'name') {
      const nameA = `${a.firstName} ${a.lastName}`.toLowerCase();
      const nameB = `${b.firstName} ${b.lastName}`.toLowerCase();
      if (nameB < nameA) return -1;
      if (nameB > nameA) return 1;
      return 0;
    }
    
    if (orderBy === 'contact') {
      return b.email.localeCompare(a.email);
    }
    
    if (orderBy === 'age') {
      return calculateAge(b.dateOfBirth) - calculateAge(a.dateOfBirth);
    }
    
    if (orderBy === 'lastVisit') {
      return new Date(b.lastVisit) - new Date(a.lastVisit);
    }
    
    if (b[orderBy] < a[orderBy]) return -1;
    if (b[orderBy] > a[orderBy]) return 1;
    return 0;
  }
  
  // Calculate age from date of birth
  const calculateAge = (dob) => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  };
  
  // Handle sort request
  const handleRequestSort = (event, property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };
  
  // Handle change page
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };
  
  // Handle change rows per page
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };
  
  // Handle delete patient
  const handleDeleteClick = (patient) => {
    setSelectedPatient(patient);
    setDeleteDialogOpen(true);
  };
  
  // Confirm delete patient
  const handleConfirmDelete = () => {
    // In a real app, this would be an API call
    setPatients(patients.filter(p => p.id !== selectedPatient.id));
    setDeleteDialogOpen(false);
    enqueueSnackbar('Patient deleted successfully', { variant: 'success' });
  };
  
  // Handle filter menu
  const handleFilterMenuOpen = (event) => {
    setFilterMenuAnchor(event.currentTarget);
  };
  
  const handleFilterMenuClose = () => {
    setFilterMenuAnchor(null);
  };
  
  // Handle action menu
  const handleActionMenuOpen = (event, patientId) => {
    setActionMenuAnchor(event.currentTarget);
    setSelectedPatientId(patientId);
  };
  
  const handleActionMenuClose = () => {
    setActionMenuAnchor(null);
    setSelectedPatientId(null);
  };
  
  // Handle export
  const handleExport = () => {
    // In a real app, this would generate a CSV or Excel file
    enqueueSnackbar('Export functionality will be implemented here', { variant: 'info' });
  };
  
  // Handle refresh
  const handleRefresh = () => {
    window.location.reload();
  };
  
  // Get unique statuses for filter
  const statuses = ['All', ...new Set(patients.map(patient => patient.status))];
  const genders = ['All', ...new Set(patients.map(patient => patient.gender))];
  
  // Calculate pagination
  const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - filteredPatients.length) : 0;
  
  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return format(parseISO(dateString), 'MMM d, yyyy');
    } catch (error) {
      return dateString;
    }
  };
  
  // Get initials for avatar
  const getInitials = (firstName, lastName) => {
    return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase();
  };

  const handleView = (id) => {
    navigate(`/patients/${id}`);
  };

  const handleEdit = (id, e) => {
    e.stopPropagation();
    navigate(`/patients/edit/${id}`);
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    // TODO: Implement delete functionality
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      setPatients(patients.filter(patient => patient.id !== id));
      enqueueSnackbar('Patient deleted successfully', { variant: 'success' });
    } catch (error) {
      enqueueSnackbar('Failed to delete patient', { variant: 'error' });
    }
  };

  const handleAddNew = () => {
    navigate('/patients/new');
  };

  if (isLoading) {
    return <div>Loading patients...</div>;
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Patient Management
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={handleAddNew}
        >
          Add New Patient
        </Button>
      </Box>

      <TextField
        fullWidth
        variant="outlined"
        placeholder="Search patients..."
        value={searchTerm}
        onChange={handleSearch}
        sx={{ mb: 3 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
        }}
      />

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Contact</TableCell>
              <TableCell>Date of Birth</TableCell>
              <TableCell>Gender</TableCell>
              <TableCell>Blood Group</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredPatients.length > 0 ? (
              filteredPatients.map((patient) => (
                <TableRow
                  key={patient.id}
                  hover
                  sx={{ cursor: 'pointer' }}
                  onClick={() => handleView(patient.id)}
                >
                  <TableCell>{patient.id}</TableCell>
                  <TableCell>{`${patient.firstName} ${patient.lastName}`}</TableCell>
                  <TableCell>
                    <div>{patient.email}</div>
                    <div>{patient.phone}</div>
                  </TableCell>
                  <TableCell>{new Date(patient.dateOfBirth).toLocaleDateString()}</TableCell>
                  <TableCell>{patient.gender}</TableCell>
                  <TableCell>{patient.bloodGroup}</TableCell>
                  <TableCell align="right">
                    <Tooltip title="View">
                      <IconButton onClick={() => handleView(patient.id)}>
                        <VisibilityIcon color="primary" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Edit">
                      <IconButton onClick={(e) => handleEdit(patient.id, e)}>
                        <EditIcon color="info" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton onClick={(e) => handleDelete(patient.id, e)}>
                        <DeleteIcon color="error" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  No patients found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default PatientList;
