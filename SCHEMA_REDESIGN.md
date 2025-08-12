# 🔄 Quotation Schema Redesign Plan

## Current Issues

1. OneToOne(Quotation ↔ Shipment) - Only 1 quote per shipment
2. OneToOne(ChatMessage ↔ Quotation) - Only 1 message per quote
3. No quotation history or versioning
4. No room-specific quotations

## Proposed New Schema

### 1. **Quotations Table** (Enhanced)

```sql
quotations:
- id (PK)
- chat_room_id (FK) --> Links to specific chat room
- shipment_id (FK) --> Links to shipment (for reference)
- created_by_user_id (FK) --> Who created the quotation
- amount (decimal)
- version (int) --> For versioning: 1, 2, 3...
- status (enum): 'PENDING', 'ACCEPTED', 'REJECTED', 'EXPIRED', 'SUPERSEDED'
- expires_at (timestamp)
- accepted_at (timestamp, nullable)
- accepted_by_user_id (FK, nullable)
- notes (text, nullable)
- created_at
- updated_at
```

### 2. **Chat Messages Table** (Modified)

```sql
chat_messages:
- id (PK)
- chat_room_id (FK)
- sender_id (FK)
- type (enum): 'TEXT', 'QUOTATION', 'DOCUMENT', 'SYSTEM'
- message (text)
- quotation_id (FK, nullable) --> References specific quotation
- document_url (nullable)
- is_read (boolean)
- sent_at
```

### 3. **Relationships**

- Shipment → OneToMany → Quotations (multiple quotes per shipment)
- ChatRoom → OneToMany → Quotations (room-specific quotes)
- Quotation → OneToMany → ChatMessages (multiple messages per quote)
- User → OneToMany → Quotations (user can create multiple quotes)

## Benefits

✅ Multiple quotations per shipment
✅ Quotation versioning and history
✅ Room-specific quotations
✅ Proper quotation lifecycle management
✅ Multiple messages can reference same quotation
✅ Better tracking of who accepted/rejected
