# System Design Diagrams (Experiments 3, 4 & 9)

## 1. Experiment 9 — E-Book Storefront Use Case & Sequence Flow
```mermaid
sequenceDiagram
    actor User
    participant Client as React Storefront UI
    participant API as Express Search API
    participant DB as MySQL eBook Database

    User->>Client: Enter search query & filters
    Client->>API: GET /api/v1/ebooks?q=Harry+Potter
    API->>DB: Query indexed ebooks, categories, authors
    DB-->>API: Matching eBook records
    API-->>Client: Paginated JSON response (< 3s SLA)
    Client-->>User: Render catalog results
```

## 2. Experiment 4 — Institutional Library Class Relationships (Preserved Workflow)
```mermaid
classDiagram
    class PhysicalBook {
        +Long id
        +String title
        +String authorName
        +Enum materialType
        +String edition
        +Decimal price
    }
    class PhysicalBookCopy {
        +Long id
        +String copyCode
        +String rackNo
        +Enum status
        +Date dateOfPurchase
    }
    class LibraryMember {
        +Long id
        +String memberCode
        +Enum memberType
        +Date dateOfMembership
        +Int booksIssuedCount
        +Int maxBookLimit
    }
    class Librarian {
        +Long id
        +String employeeCode
        +String designation
    }
    class LibraryTransaction {
        +Long id
        +String transactionCode
        +Date dateOfIssue
        +Date dueDate
        +Date dateOfReturn
        +Enum status
    }
    class LibraryBill {
        +Long id
        +String billNo
        +Date billDate
        +Decimal totalAmount
        +Enum status
    }

    PhysicalBook "1" --> "*" PhysicalBookCopy : has copies
    LibraryMember "1" --> "*" LibraryTransaction : borrows
    PhysicalBookCopy "1" --> "*" LibraryTransaction : circulated in
    Librarian "1" --> "*" LibraryTransaction : issues/returns
    Librarian "1" --> "*" LibraryBill : creates
    LibraryMember "1" --> "*" LibraryBill : pays
```

## 3. Experiment 4 — Physical Book Lifecycle State Diagram (Activity 3.1)
```mermaid
stateDiagram-v2
    [*] --> Available : Cataloged in Branch
    Available --> Issued : Librarian issues copy
    Issued --> Renewed : Member renews before due date
    Renewed --> Issued : Active loan period
    Issued --> Available : Returned to Library
    Renewed --> Available : Returned to Library
    Issued --> Overdue : Past due date
    Overdue --> Available : Returned + Fine/Bill settled
```

## 4. Dual-Workflow Separation Overview
```mermaid
flowchart LR
    IAM["Shared IAM & Operations (users, roles, permissions, notifications, audit_logs)"]
    Digital["Workflow A: Digital Storefront & Reader (ebooks, cart, orders, payments, subscriptions, personal_libraries)"]
    Library["Workflow B: Institutional Library (institutions, branches, library_members, physical_books, library_transactions, library_bills)"]

    IAM --> Digital
    IAM --> Library
```
