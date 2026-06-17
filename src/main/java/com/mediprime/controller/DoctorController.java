package com.mediprime.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;

import com.mediprime.entity.Appointment;
import com.mediprime.entity.Doctor;
import com.mediprime.entity.Patient;
import com.mediprime.entity.Prescription;
import com.mediprime.repository.IAppointmentRepository;
import com.mediprime.repository.IOrderRepository;
import com.mediprime.repository.IPrescriptionRepository;
import com.mediprime.service.IDoctorService;
import com.mediprime.service.IMedicineService;

import jakarta.servlet.http.HttpSession;

@Controller
@RequestMapping("/doctor-api")
public class DoctorController {
	
	@Autowired
	private IDoctorService service;
	
	@Autowired
	private IAppointmentRepository appointmentRepository;
	
	@Autowired
	private IAppointmentRepository appointmentRepo;
	
	@Autowired
	private IPrescriptionRepository  prescriptionRepo;
	
	@Autowired
	private IOrderRepository orderRepo;
	
	@Autowired
	private IMedicineService medicineService;
	
	
	
	@GetMapping("/doctor-login")
    public String showLogin() {
        return "doctor_login";
    }
	
	@PostMapping("/login")
	public String login(@RequestParam String email,
	                    @RequestParam String password,
	                    Model model, HttpSession session) {

	    Doctor doctor = service.login(email, password);

	    if (doctor != null) {

	        if ("APPROVED".equals(doctor.getStatus())) {

	            session.setAttribute("doctor", doctor);
	            model.addAttribute("doctor", doctor);
	            return "doctor_dashboard";

	        } else {
	            model.addAttribute("error", "Account not approved yet");
	            return "doctor_login";
	        }

	    } else {

	        Doctor existing = service.findByEmail(email);

	        if (existing == null) {
	            model.addAttribute("msg", "User not found, please register");
	            return "doctor_register";
	        } else {
	            model.addAttribute("error", "Invalid password");
	            return "doctor_login";
	        }
	    }
	}
	 @GetMapping("/doctor-register")
	    public String showRegister() {
	        return "doctor_register";
	    }

	    // ✅ Register Logic
	 @PostMapping("/register")
	 public String register(@ModelAttribute("doctor") Doctor doctor,
	                        org.springframework.validation.BindingResult result,
	                        Model model) {

	     if (result.hasErrors()) {
	         return "doctor_register";
	     }

	     if (service.findByEmail(doctor.getEmail()) != null) {
	         model.addAttribute("error", "Email already exists");
	         return "doctor_register";
	     }

	     // ✅ Important line
	     doctor.setStatus("PENDING");

	     service.register(doctor);

	     model.addAttribute("success", "Registration successful, wait for admin approval");
	     return "doctor_login";
	 }
	 
	 
	 
	    // ✅ Dashboard Page
	    @GetMapping("/doctor")
	    public String dashboard(HttpSession session, Model model) {
	    	Doctor doctor = (Doctor) session.getAttribute("doctor");
	    	model.addAttribute("doctor", doctor);
	        return "doctor_dashboard";
	    }
	    
//	    @GetMapping("/appointments")
//	    public String appointments(Model model, HttpSession session) {
//
//	        Doctor doctor = (Doctor) session.getAttribute("doctor");
//
//	        if (doctor == null) {
//	            return "redirect:/doctor-api/doctor-login";
//	        }
//
//	        model.addAttribute("appointments", doctor.getAppointments());
//
//	        return "doctor_appointments";
//	    }
	    @GetMapping("/appointments")
	    public String appointments(Model model, HttpSession session) {

	        Doctor sessionDoctor = (Doctor) session.getAttribute("doctor");

	        if (sessionDoctor == null) {
	            return "redirect:/doctor-api/doctor-login";
	        }


	        Doctor doctor = service.findByEmail(sessionDoctor.getEmail());


	        model.addAttribute(
	            "appointments",
	            doctor.getAppointments()
	        );


	        return "doctor_appointments";
	    }
	    
	    @GetMapping("/patients")
	    public String patients(Model model, HttpSession session) {

	        Doctor doctor = (Doctor) session.getAttribute("doctor");

	        if (doctor == null) {
	            return "redirect:/doctor-api/doctor-login";
	        }

	        // get patients from appointments
	        List<Patient> patients = doctor.getAppointments()
	                .stream()
	                .map(a -> a.getPatient())
	                .distinct()
	                .toList();

	        model.addAttribute("patients", patients);

	        return "doctor_patients";
	    }
//	    ================================================
//	    @GetMapping("/acceptAppointment")
//	    public String acceptAppointment(@RequestParam Integer id) {
//
//	        Appointment appt = appointmentRepo.findById(id).get();
//
//	        appt.setStatus("ACCEPTED");
//
//	        appointmentRepo.save(appt);
//
//	        return "redirect:/doctor-api/appointments";
//	    }
//	    @GetMapping("/rejectAppointment")
//	    public String rejectAppointment(@RequestParam Integer id) {
//
//	        Appointment appt = appointmentRepo.findById(id).get();
//
//	        appt.setStatus("REJECTED");
//
//	        appointmentRepo.save(appt);
//
//	        return "redirect:/doctor-api/appointments";
//	    }
	    
//	    @GetMapping("/acceptAppointment/{id}")
//	    public String acceptAppointment(@PathVariable int id, Model model) {
//
//	        Appointment appointment =
//	                appointmentRepository.findById(id).orElse(null);
//
//	        if(appointment != null){
//
//	            appointment.setStatus("ACCEPTED");
//	            appointmentRepository.save(appointment);
//
//	            return "redirect:/doctor-api/consult?id=" + id;
//	        }
//
//	        return "redirect:/doctor-api/appointments";
//	    }
//
//
	    @GetMapping("/acceptAppointment/{id}")
	    public String acceptAppointment(@PathVariable int id) {

	        Appointment appointment =
	                appointmentRepository.findById(id)
	                .orElse(null);

	        if (appointment != null) {

	            appointment.setStatus("ACCEPTED");
	            appointmentRepository.save(appointment);

	            // open consultation page
	            return "redirect:/doctor-api/consult?id=" + id;
	        }

	        return "redirect:/doctor-api/appointments";
	    }
	    @GetMapping("/rejectAppointment/{id}")
	    public String rejectAppointment(@PathVariable int id){

	        Appointment appointment =
	                appointmentRepository.findById(id).orElse(null);

	        if(appointment != null){

	            appointment.setStatus("REJECTED");
	            appointmentRepository.save(appointment);
	        }

	        return "redirect:/doctor-api/appointments";
	    }
	    @GetMapping("/consult")
	    public String consult(@RequestParam Integer id,
	                          Model model) {

	        Appointment appt =
	                appointmentRepo.findById(id).get();

	        model.addAttribute("appointment", appt);
	        
	        model.addAttribute("medicines",
	                medicineService.getAllMedicines());

	        return "doctor_consultation";
	    }
	    
	 

	    @PostMapping("/savePrescription")
	    public String savePrescription(
	            @RequestParam("appointmentId") int appointmentId,
	            @RequestParam("diagnosis") String diagnosis,
	            @RequestParam("suggestions") String suggestions,
	            @RequestParam("medicines") String medicines) {

	        // 1. Get appointment
	        Appointment appointment = appointmentRepo
	                .findById(appointmentId)
	                .orElse(null);

	        if (appointment == null) {
	            return "redirect:/doctor-api/appointments?error=appointmentNotFound";
	        }

	        // 2. Check if prescription already exists for this appointment
	        Prescription prescription = prescriptionRepo
	                .findByAppointmentId(appointmentId);

	        // 3. If not exists → create new
	        if (prescription == null) {
	            prescription = new Prescription();
	            prescription.setAppointment(appointment);
	        }

	        // 4. Set / update data
	        prescription.setDiagnosis(diagnosis);
	        prescription.setSuggestions(suggestions);
	        prescription.setMedicines(medicines);

//	        prescription.setStatus("PENDING");
	        // 5. Save (insert or update)
	        prescriptionRepo.save(prescription);

	        return "redirect:/doctor-api/appointments?success=prescriptionSaved";
	    }
	  
@GetMapping("/profile")
	    public String profile(HttpSession session, Model model) {

	        Doctor doctor = (Doctor) session.getAttribute("doctor");

	        model.addAttribute("doctor", doctor);

	        return "doctor_profile";
	    }
	    
	    @GetMapping("/edit-profile")
	    public String editProfile(HttpSession session,
	                              Model model) {

	        Doctor doctor =
	                (Doctor) session.getAttribute("doctor");

	        if (doctor == null) {
	            return "redirect:/doctor-api/doctor-login";
	        }

	        model.addAttribute("doctor", doctor);

	        return "doctor_edit_profile";
	    }

	    @PostMapping("/update-profile")
	    public String updateProfile(
	            @ModelAttribute Doctor formDoctor,
	            HttpSession session) {

	        Doctor doctor =
	                (Doctor) session.getAttribute("doctor");

	        if (doctor == null) {
	            return "redirect:/doctor-api/doctor-login";
	        }

	        doctor.setName(formDoctor.getName());
	        doctor.setEmail(formDoctor.getEmail());
	        doctor.setContact(formDoctor.getContact());
	        doctor.setQualification(formDoctor.getQualification());
	        doctor.setSpecialization(formDoctor.getSpecialization());
	        doctor.setExperience(formDoctor.getExperience());
	        doctor.setAvailability(formDoctor.getAvailability());

	        service.register(doctor);

	        session.setAttribute("doctor", doctor);

	        return "redirect:/doctor-api/profile";
	    }
	    
	    @GetMapping("/logout")
	    public String logout(HttpSession session) {
	        session.invalidate();   // destroy session
	        return "logout";
	    }
}