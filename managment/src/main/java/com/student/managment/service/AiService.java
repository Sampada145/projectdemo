package com.student.managment.service;

import org.springframework.stereotype.Service;
import java.util.HashMap;
import java.util.Map;

@Service
public class AiService {

    private final Map<String, String> knowledgeBase = new HashMap<>();

    public AiService() {
        // Initialize knowledge base with detailed programming explanations
        knowledgeBase.put("recursion", """
            ### 🔄 Recursion in Programming
            
            **Recursion** is a programming technique where a function calls itself to solve a smaller instance of the same problem.
            
            #### 🗝️ Key Parts of a Recursive Function:
            1. **Base Case**: The condition under which the recursion stops (prevents infinite loop/StackOverflow).
            2. **Recursive Case**: The part of the function where the function calls itself with a modified (usually smaller) argument.
            
            #### 💻 Example (Factorial in Java):
            ```java
            public int factorial(int n) {
                if (n <= 1) return 1; // Base Case
                return n * factorial(n - 1); // Recursive Case
            }
            ```
            """);

        knowledgeBase.put("oop", """
            ### 🏛️ Object-Oriented Programming (OOP)
            
            **Object-Oriented Programming** is a paradigm based on the concept of "objects", which contain data (fields) and code (methods).
            
            #### 🌟 The 4 Pillars of OOP:
            1. **Inheritance**: A mechanism where a new class inherits properties and behaviors of an existing class (extends).
            2. **Polymorphism**: The ability of a single function or object to take on multiple forms (Method Overloading and Method Overriding).
            3. **Encapsulation**: Bundling fields and methods inside a class, and restricting direct access (using `private` fields with getters/setters).
            4. **Abstraction**: Hiding complex implementation details and showing only the essential features (using interfaces or abstract classes).
            """);

        knowledgeBase.put("polymorphism", """
            ### 🎭 Polymorphism
            
            **Polymorphism** is the ability of an object or function to behave differently in different contexts.
            
            #### 1. Compile-time Polymorphism (Method Overloading):
            Multiple methods in the same class have the same name but different parameters.
            ```java
            class MathOperations {
                int add(int a, int b) { return a + b; }
                double add(double a, double b) { return a + b; }
            }
            ```
            
            #### 2. Runtime Polymorphism (Method Overriding):
            A child class provides a specific implementation of a method that is already defined in its parent class.
            ```java
            class Animal {
                void makeSound() { System.out.println("Animal makes sound"); }
            }
            class Dog extends Animal {
                @Override
                void makeSound() { System.out.println("Bark! 🐶"); }
            }
            ```
            """);

        knowledgeBase.put("encapsulation", """
            ### 🔒 Encapsulation
            
            **Encapsulation** is the practice of wrapping data (variables) and code (methods) together as a single unit, shielding it from direct modification.
            
            #### 🛠️ How to implement it:
            1. Declare the variables of a class as `private`.
            2. Provide public `getter` and `setter` methods to modify and view the variable values safely.
            
            #### 💻 Example:
            ```java
            public class User {
                private String email; // Private variable
            
                public String getEmail() { return this.email; }
                public void setEmail(String email) {
                    if(email.contains("@")) { // Validation logic
                        this.email = email;
                    }
                }
            }
            ```
            """);

        knowledgeBase.put("inheritance", """
            ### 👪 Inheritance
            
            **Inheritance** allows a class (subclass/child) to inherit the properties and methods of another class (superclass/parent), promoting code reusability.
            
            #### 💻 Example in Java:
            ```java
            class Vehicle {
                int speed = 60;
            }
            class Car extends Vehicle {
                int wheels = 4;
            }
            // A Car object now has access to both 'wheels' and 'speed'.
            ```
            """);

        knowledgeBase.put("abstraction", """
            ### 🧱 Abstraction
            
            **Abstraction** is the process of hiding internal details and showing only key features. It simplifies design by focusing on *what* an object does rather than *how* it does it.
            
            #### 🛠️ Ways to achieve it:
            1. **Abstract Classes**: Classes declared with `abstract` that cannot be instantiated and can contain abstract methods. (0-100% abstraction).
            2. **Interfaces**: Blueprints of classes containing abstract methods. (100% abstraction).
            """);

        knowledgeBase.put("array", """
            ### 📊 Arrays
            
            An **Array** is a linear data structure containing elements of the same data type stored at contiguous memory locations.
            
            #### ⚡ Key Characteristics:
            - **Fixed Size**: Once created, the size of an array cannot be changed.
            - **Indexing**: Elements are accessed via 0-indexed values.
            - **Complexity**: Accessing an element by index is $O(1)$ time complexity.
            """);

        knowledgeBase.put("linkedlist", """
            ### 🔗 Linked List
            
            A **Linked List** is a linear data structure where elements are not stored in contiguous locations. Instead, each element (node) contains a data field and a pointer (link) to the next node in the sequence.
            
            #### ⚖️ Array vs Linked List:
            - Arrays have $O(1)$ access time but fixed size.
            - Linked Lists have dynamic sizes and fast insertions/deletions ($O(1)$), but slow access times ($O(n)$ search).
            """);

        knowledgeBase.put("stack", """
            ### 🥞 Stack Data Structure
            
            A **Stack** is a linear data structure that follows the **LIFO (Last In First Out)** principle. The element added last is the first one to be removed.
            
            #### 🛠️ Key Operations:
            - **push(x)**: Insert element $x$ onto the stack.
            - **pop()**: Remove and return the top element.
            - **peek()**: View the top element without removing it.
            """);

        knowledgeBase.put("queue", """
            ### 🚶‍♂️🚶‍♀️ Queue Data Structure
            
            A **Queue** is a linear data structure that follows the **FIFO (First In First Out)** principle. The element added first is the first one to be removed.
            
            #### 🛠️ Key Operations:
            - **enqueue(x)**: Insert element $x$ at the tail (rear).
            - **dequeue()**: Remove and return the element at the head (front).
            """);

        knowledgeBase.put("lms", """
            ### 🏫 LMS Platform Guide
            Welcome to the LMS! Here is a quick guide on how to navigate:
            1. **Dashboard**: Track your overall courses, orders, and stats.
            2. **Courses**: Browse and buy courses. Click on the details and choose your batch.
            3. **My Courses**: Access your purchased courses, watch lectures, submit assignments, and take quizzes.
            4. **Compiler**: While watching lectures, use the compiler on the right to test your code.
            """);
    }

    public Map<String, String> getChatReply(String userMessage) {
        String msg = userMessage.toLowerCase().trim();
        Map<String, String> response = new HashMap<>();

        // Keyword searches
        for (Map.Entry<String, String> entry : knowledgeBase.entrySet()) {
            if (msg.contains(entry.getKey())) {
                response.put("reply", entry.getValue());
                return response;
            }
        }

        // Contextual/Generative Fallback responses
        if (msg.contains("hello") || msg.contains("hi ") || msg.contains("hey")) {
            response.put("reply", "Hello! 👋 I am your built-in AI Coding Tutor. Ask me any question about programming concepts like Recursion, OOP, Stack, Queue, Arrays, or how to use the LMS platform!");
        } else if (msg.contains("thank")) {
            response.put("reply", "You're very welcome! 🎓 Keep coding and learning! If you have any other questions, just ask.");
        } else {
            response.put("reply", "### 🤖 AI Tutor Response\n\nThat's an interesting question! As your programming assistant, I can help you learn core computer science concepts.\n\nCould you specify if you are asking about:\n- **OOP concepts** (Inheritance, Polymorphism, Abstraction, Encapsulation)\n- **Data Structures** (Arrays, Linked Lists, Stacks, Queues)\n- **Algorithms** (Recursion, Sorting, Searching)\n- **How to navigate the LMS platform**?\n\nType in any of these terms and I will explain them with complete code examples!");
        }

        return response;
    }
}
