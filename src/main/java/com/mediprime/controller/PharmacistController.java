package com.mediprime.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

import com.mediprime.entity.Medicine;
import com.mediprime.entity.Pharmacist;
import com.mediprime.entity.Prescription;
import com.mediprime.repository.IPrescriptionRepository;
import com.mediprime.service.IMedicineService;
import com.mediprime.service.IPharmacistService;

import jakarta.servlet.http.HttpSession;

@Controller
public class PharmacistController {
  
	@Autowired
	private IPharmacistService service;
	@Autowired
	private IMedicineService medicineService;
	
	@Autowired
	private IPrescriptionRepository prescriptionRepo;
	
	// to show only login page
	@GetMapping("/pharm")
	public String showLogin() {
		return "Pharmacist_login_page";
	}
	

	//login page
	@PostMapping("/pharmLogin")
	public String login(@RequestParam String email,
	                    @RequestParam String password,
	                    Model model, HttpSession session) {

	    Pharmacist pharmacist = service.login(email, password);

	    if (pharmacist != null) {

	        if ("APPROVED".equals(pharmacist.getStatus())) {

	            session.setAttribute("pharmacist", pharmacist);

	            return "redirect:/pharmacistDashboard";
	            

	        } else {
	            model.addAttribute("error", "Account not approved yet");
	            return "Pharmacist_login_page";
	        }

	    } else {

	       Pharmacist existing = service.findByEmail(email);

	        if (existing == null) {
	            model.addAttribute("msg", "User not found, please register");
	            return "Pharmacist_register_page";
	        } else {
	            model.addAttribute("error", "Invalid password");
	            return "Pharmacist_login_page";
	        }
	    }
	}
	// ✅ Show Register Page
		@GetMapping("/pharmacistRegister")
		public String showRegister() {
			return "Pharmacist_register_page";
		}

		@PostMapping("/pharmacistRegister")
		 public String register(@ModelAttribute("pharmacist") Pharmacist pharmacist,
		                        org.springframework.validation.BindingResult result,
		                        Model model) {

		     if (result.hasErrors()) {
		         return "Pharmacist_register_page";
		     }

		     if (service.findByEmail(pharmacist.getEmail()) != null) {
		         model.addAttribute("error", "Email already exists");
		         return "Pharmacist_register_page";
		     }

		     // ✅ Important line
		     pharmacist.setStatus("PENDING");

		     service.register(pharmacist);

		     model.addAttribute("success", "Registration successful, wait for admin approval");
		     return "Pharmacist_login_page";
		 }
		
		 // ✅ Dashboard Page
		@GetMapping("/pharmacistDashboard")
		public String pharmacistDashboard(HttpSession session,
		                                  Model model) {

		    Pharmacist pharmacist =
		            (Pharmacist) session.getAttribute("pharmacist");

		    if (pharmacist == null) {
		        return "redirect:/pharm";
		    }
		    long totalOrders = prescriptionRepo.count();

		    model.addAttribute("totalOrders", totalOrders);

		    model.addAttribute("pharmacist", pharmacist);

		    model.addAttribute("totalMedicines",
		            medicineService.getMedicineCount());

		    model.addAttribute("lowStockCount",
		            medicineService.getLowStockCount());

		    model.addAttribute("expiringCount",
		            medicineService.getExpiringMedicineCount());
		    
		 

		    return "pharmacist_dashboard";
		}
	    
	    @GetMapping("/medicines")
	    public String medicines(Model model) {

	        model.addAttribute("medicines",
	                medicineService.getAllMedicines());

	        model.addAttribute("medicine",
	                new Medicine());

	        return "medicines";
	    }
	    
	    @GetMapping("/addMedicine")
	    public String addMedicinePage() {
	        return "add_medicines";
	    }
	    @PostMapping("/addMedicine")
	    public String addMedicine(
	            @ModelAttribute Medicine medicine) {

	        medicineService.save(medicine);

	        return "redirect:/medicines";
	    }
	    
	    
	    @GetMapping("/deleteMedicine")
	    public String deleteMedicine(
	            @RequestParam Integer id) {

	        medicineService.deleteMedicine(id);

	        return "redirect:/medicines";
	    }
	    
	    
	    @GetMapping("/editMedicine")
	    public String editMedicine(
	            @RequestParam Integer id,
	            Model model) {
	    	 Medicine medicine = medicineService.getMedicineById(id);



	    	    model.addAttribute("medicine", medicine);

	    	    return "pharmacist_edit_medicines";
	    }
	    
	    
	    @PostMapping("/updateMedicine")
	    public String updateMedicine(
	            @ModelAttribute Medicine medicine) {

	        medicineService.save(medicine);

	        return "redirect:/medicines";
	    }
	    @GetMapping("/viewOrders")
	    public String viewOrders(Model model) {

	    	List<Prescription> list = prescriptionRepo.findAll();

	        model.addAttribute("prescriptions", list);

	        return "pharmacist_prescriptions";
	    }
	    @GetMapping("/pharmacist/prescription/{id}")
	    public String viewPrescription(@PathVariable Integer id, Model model) {

	        Prescription p = prescriptionRepo.findById(id)
	                .orElseThrow(() -> new RuntimeException("Not found"));

	        model.addAttribute("prescription", p);
	        model.addAttribute("medicines",
	                medicineService.getAllMedicines());

	        return "pharmacist_prescription_view";
	    }
	    
	    @GetMapping("/completedOrders")
	    public String completed(Model model) {

	        model.addAttribute("prescriptions",
	                prescriptionRepo.findByStatus("COMPLETED"));

	        return "pharmacist_prescriptions";
	    }
	    @PostMapping("/pharmacist/completeOrder")
	    public String completeOrder(
	            @RequestParam Integer id,
	            @RequestParam String medicines,
	            @RequestParam String suggestions) {

	        Prescription p =
	                prescriptionRepo.findById(id)
	                        .orElseThrow();
	        String[] items = medicines.split("\n");

	        for (String item : items) {

	            if (item.trim().isEmpty())
	                continue;

	            String[] parts = item.split(" x ");

	            if (parts.length != 2)
	                continue;

	            String medicineName = parts[0].trim();
	            int qty = Integer.parseInt(parts[1].trim());

	            Medicine med = medicineService.findByName(medicineName);

	            if (med != null) {

	                Integer currentStock = med.getStock();

	                if (currentStock != null && currentStock >= qty) {

	                    med.setStock(currentStock - qty);

	                    medicineService.save(med);
	                }
	            }
	        }
	        
	        p.setMedicines(medicines);
	        p.setSuggestions(suggestions);
	        p.setStatus("COMPLETED");

	        prescriptionRepo.save(p);

	        return "redirect:/viewOrders";
	    }
		
		@GetMapping("/pharmacistprofile")
	    public String profile(HttpSession session, Model model) {

	        Pharmacist pharmacist = (Pharmacist) session.getAttribute("pharmacist");

	        model.addAttribute("pharmacist", pharmacist);

	        return "pharmacist_profile";
	    }
		
		@GetMapping("/edit-pharmacist-profile")
		public String editProfile(HttpSession session,
		                          Model model) {

		    Pharmacist pharmacist =
		            (Pharmacist) session.getAttribute("pharmacist");

		    if (pharmacist == null) {
		        return "redirect:/pharm";
		    }

		    model.addAttribute("pharmacist", pharmacist);

		    return "pharmacist_edit_profile";
		}

		@PostMapping("/update-pharmacist-profile")
		public String updateProfile(
		        @ModelAttribute Pharmacist formPharmacist,
		        HttpSession session) {

		    Pharmacist pharmacist =
		            (Pharmacist) session.getAttribute("pharmacist");

		    if (pharmacist == null) {
		        return "redirect:/pharm";
		    }

		    pharmacist.setName(formPharmacist.getName());
		    pharmacist.setEmail(formPharmacist.getEmail());
		    pharmacist.setContact(formPharmacist.getContact());
		    pharmacist.setLicense(formPharmacist.getLicense());
//		    pharmacist.setLicenseNumber(formPharmacist.getLicenseNumber());

		    service.register(pharmacist);

		    session.setAttribute("pharmacist", pharmacist);

		    return "redirect:/pharmacistprofile";
		}
	    
	    @GetMapping("/pharmacistLogout")
	    public String logout(HttpSession session) {
	        session.invalidate();   // destroy session
	        return "pharmacist_logout";
	    }
		 
		   
		    
}
