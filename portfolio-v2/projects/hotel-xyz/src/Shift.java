public class Shift {
    Node head;

    static class Node {
        String namaShift;
        String jamAwal;
        String jamAkhir;
        Node next;

        Node(String namaShift, String jamAwal, String jamAkhir) {
            this.namaShift = namaShift;
            this.jamAwal = jamAwal;
            this.jamAkhir = jamAkhir;
            this.next = null;
        }
    }
    public void pegawaiShift(String nama, String jamAwal, String jamAkhir) {
        Node newNode = new Node(nama, jamAwal, jamAkhir);
        if(head == null) {
            head = newNode;
            head.next = head;
        } else {
            Node last = head;
            while (last.next != head) {
                last = last.next;
            }
            last.next = newNode;
            newNode.next = head;
        }
    }
    Node current;
    public void circular() {
        current = head;
    } 
    public void lanjutShift() {
        if (current != null) {
            current = current.next;
        }
    }
    public String getCurrentNama() {
        return current.namaShift;
    }
    public void setJam(int jamM) {
        String targetShift = "";

    if (jamM >= 6 && jamM < 12) {
        targetShift = "Pagi";
    } else if (jamM >= 12 && jamM < 18) {
        targetShift = "Siang";
    } else if (jamM >= 18 && jamM <= 23) {
        targetShift = "Malam";
    } else if (jamM >= 0 && jamM < 6) {
        targetShift = "Subuh";
    } else {
        System.out.println("Jam tidak valid.");
        return;
    }

    Node temp = head;
    do { // karena 24 jam.
        if (temp.namaShift.equals(targetShift)) {
            current = temp;
            return;
        }
        temp = temp.next;
    } while (temp != head);
}
    public void allShift() {
    if (current == null) {
        System.out.println("Shift belum diatur.");
        return;
    }
    switch (current.namaShift) {
        case "Pagi":
            System.out.println("Pak Rio (06.00 - 12.00)");
            break;
        case "Siang":
            System.out.println("Pak Malvin (12.00 - 18.00)");
            break;
        case "Sore":
            System.out.println("Bu Chae (18.00 - 00.00)");
            break;
        case "Subuh":
            System.out.println("Bu Zara (00.00 - 06.00)");
            break;
        default:
            System.out.println("Shift tidak ditemukan.");
            break;
    }
}
  }


