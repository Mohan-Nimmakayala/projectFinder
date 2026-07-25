package com.codegnan;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class ProjectFinderBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(ProjectFinderBackendApplication.class, args);
		System.out.println("Project Finder Backend is up and running!");
	}

}
