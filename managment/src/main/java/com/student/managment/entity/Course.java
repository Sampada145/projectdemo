//package com.student.managment.entity;
//
//import jakarta.persistence.*;
//import lombok.*;
//
//@Entity
//
//@Getter
//@Setter
//@NoArgsConstructor
//@AllArgsConstructor
//@Builder
//
//public class Course {
//     
//	@ManyToOne
//	@JoinColumn(name = "teacher_id")
//	private User teacher;
//	
//    @Id
//    @GeneratedValue(strategy = GenerationType.IDENTITY)
//    private Long courseId;  
//
//    private String courseName;
//
//    private Double price;
//
//    private String description;
//
//    private String imageUrl;
//    
//    private Double averageRating;
//}

package com.student.managment.entity;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonManagedReference;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Course {

    @ManyToOne
    @JoinColumn(name = "teacher_id")
    private User teacher;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long courseId;

    private String courseName;
    private Double price;
    private String description;
    private String imageUrl;

    @OneToMany(mappedBy = "course", cascade = CascadeType.ALL, orphanRemoval = true, fetch = jakarta.persistence.FetchType.EAGER)
    @JsonManagedReference
    private List<Batch> batches;
    
   
}