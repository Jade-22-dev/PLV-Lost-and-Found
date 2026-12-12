-- ==========================================================
-- DUMMY STUDENTS
-- ==========================================================

-- Insert into USERS
INSERT INTO users (department_id, user_role, first_name, last_name, email)
VALUES
(1, 'STUDENT', 'Mark', 'Santos', 'mark.santos@student.plv.edu.ph'),
(1, 'STUDENT', 'Angela', 'Reyes', 'angela.reyes@student.plv.edu.ph'),
(1, 'STUDENT', 'Joshua', 'Cruz', 'joshua.cruz@student.plv.edu.ph'),
(2, 'STUDENT', 'Sofia', 'Garcia', 'sofia.garcia@student.plv.edu.ph'),
(2, 'STUDENT', 'Daniel', 'Mendoza', 'daniel.mendoza@student.plv.edu.ph'),
(2, 'STUDENT', 'Isabella', 'Torres', 'isabella.torres@student.plv.edu.ph'),
(3, 'STUDENT', 'Nathan', 'Flores', 'nathan.flores@student.plv.edu.ph'),
(3, 'STUDENT', 'Camille', 'Ramos', 'camille.ramos@student.plv.edu.ph'),
(3, 'STUDENT', 'Gabriel', 'Aquino', 'gabriel.aquino@student.plv.edu.ph'),
(4, 'STUDENT', 'Nicole', 'Castro', 'nicole.castro@student.plv.edu.ph'),
(4, 'STUDENT', 'Adrian', 'Bautista', 'adrian.bautista@student.plv.edu.ph'),
(4, 'STUDENT', 'Chloe', 'Villanueva', 'chloe.villanueva@student.plv.edu.ph'),
(5, 'STUDENT', 'Ethan', 'Navarro', 'ethan.navarro@student.plv.edu.ph'),
(5, 'STUDENT', 'Mia', 'Domingo', 'mia.domingo@student.plv.edu.ph'),
(5, 'STUDENT', 'Liam', 'Fernandez', 'liam.fernandez@student.plv.edu.ph');


-- Insert into STUDENTS

INSERT INTO students (user_id, student_number, course_id, section_id)
VALUES
(1, '23-00001', 1, 1),
(2, '26-00002', 1, 2),
(3, '26-00003', 2, 4),
(4, '26-00004', 4, 10),
(5, '26-00005', 5, 12),
(6, '26-00006', 6, 14),
(7, '26-00007', 10, 30),
(8, '26-00008', 11, 32),
(9, '26-00009', 12, 34),
(10, '25-00010', 14, 40),
(11, '25-00011', 15, 42),
(12, '25-00012', 16, 44),
(13, '24-00013', 17, 48),
(14, '24-00014', 17, 49),
(15, '24-00015', 17, 50);



-- ==========================================================
-- DUMMY FACULTIES
-- ==========================================================

-- Insert into USERS
INSERT INTO users (department_id, user_role, first_name, last_name, email)
VALUES
(1, 'Faculty', 'Roberto', 'Dela Cruz', 'roberto.delacruz@plv.edu.ph'),
(2, 'Faculty', 'Maricel', 'Santiago', 'maricel.santiago@plv.edu.ph'),
(3, 'Faculty', 'Antonio', 'Rivera', 'antonio.rivera@plv.edu.ph'),
(4, 'Faculty', 'Patricia', 'Morales', 'patricia.morales@plv.edu.ph'),
(5, 'Faculty', 'Eduardo', 'Aquino', 'eduardo.aquino@plv.edu.ph');


-- Insert into FACULTIES
INSERT INTO faculties (faculty_id, user_id, staff_type)
VALUES
('FAC-0001', 16, 'Academic'),
('FAC-0002', 17, 'Academic'),
('FAC-0003', 18, 'Non-Academic'),
('FAC-0004', 19, 'Academic'),
('FAC-0005', 20, 'Non-Academic');



-- ==========================================================
-- DUMMY ALLOWED ADMIN NUMBERS
-- ==========================================================

-- Allowed only to register as admin
INSERT INTO allowed_admin_numbers (admin_number, full_name)
VALUES
('ADMIN-0002', 'Maria Santos'),
('ADMIN-0003', 'Pedro Reyes'),
('ADMIN-0004', 'Ana Garcia'),
('ADMIN-0005', 'Carlos Mendoza'),
('ADMIN-0006', 'Sofia Ramirez'),
('ADMIN-0007', 'Miguel Torres'),
('ADMIN-0008', 'Isabella Flores'),
('ADMIN-0009', 'Gabriel Cruz'),
('ADMIN-0010', 'Patricia Rivera');
