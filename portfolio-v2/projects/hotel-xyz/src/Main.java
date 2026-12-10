import java.util.Scanner;
import java.util.Stack;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        LayananList daftarLayanan = new LayananList();
        Shift shift = new Shift();
        Stack<riwayatAksi> aksiStack = new Stack<>();
        QueuePemesanan queuePemesanan = new QueuePemesanan();
        ketersediaanKamar.tambahKamar();

        while (true) {
            System.out.println("\n======== Selamat Datang di Hotel XYZ ========");
            System.out.println("\nMasukkan pilihan Anda:");
            System.out.println("1. Buat reservasi baru");
            System.out.println("2. Lihat riwayat pelanggan");
            System.out.println("3. Tampilkan ketersediaan kamar");
            System.out.println("4. Lihat Riwayat tambahan pemesanan");
            System.out.println("5. Lihat shift kerja hotel");
            System.out.println("6. Undo Stack");
            System.out.print("Pilihan: ");
            int menu = scanner.nextInt();
            scanner.nextLine();

            switch (menu) {
                case 1:
                    // Buat reservasi baru
                    System.out.println("\nSilahkan isi data pelanggan.");
                    System.out.print("Masukkan Nama: ");
                    String nama = scanner.nextLine();
                    System.out.print("Masukkan Nomor Telp: ");
                    String noTelp = scanner.nextLine();
                    System.out.print("Masukkan Alamat: ");
                    String alamat = scanner.nextLine();
                    Pelanggan pelanggan = new Pelanggan(nama, noTelp, alamat);

                    boolean inputData = true;
                    while (inputData) {
                        System.out.println("\nPilih jenis Kamar.");
                        System.out.println("1. Kamar Reguler (A1 - A20)");
                        System.out.println("2. Kamar Deluxe (B1- B15)");
                        System.out.println("3. Kamar Suite (C1 - C8)");
                        System.out.print("Masukkan pilihan: ");
                        int pilihan = scanner.nextInt();
                        scanner.nextLine();

                        System.out.print("Masukkan nomor kamar: ");
                        String nomorKamar = scanner.nextLine();
                        if (!ketersediaanKamar.kamarTersedia(nomorKamar)) {
                            System.out.println("Kamar " + nomorKamar + " tidak tersedia. Silakan pilih kamar lain.");
                            continue;
                        }

                        System.out.print("Masukkan kapasitas kamar: ");
                        int kapasitas = scanner.nextInt();
                        scanner.nextLine();

                        int batasKapasitas = 0;
                        String namaKamar = "";
                        switch (pilihan) {
                            case 1:
                                batasKapasitas = 2;
                                namaKamar = "Reguler";
                                break;
                            case 2:
                                batasKapasitas = 4;
                                namaKamar = "Deluxe";
                                break;
                            case 3:
                                batasKapasitas = 6;
                                namaKamar = "Suite";
                                break;
                            default:
                                System.out.println("Pilihan tidak valid.");
                                continue;
                        }

                        // Validasi kapasitas dan upgrade kamar
                        if (kapasitas > batasKapasitas) {
                            if (pilihan == 1 && kapasitas <= 4) {
                                System.out.print("Kapasitas melebihi batas. Mohon upgrade ke kamar Deluxe (ya/tidak): ");
                                String upgrade = scanner.nextLine();
                                if (upgrade.equalsIgnoreCase("ya")) {
                                    pilihan = 2;
                                    batasKapasitas = 4;
                                    namaKamar = "Deluxe";
                                } else {
                                    continue;
                                }
                            } else if (kapasitas > 4 && kapasitas <= 6) {
                                System.out.print("Kapasitas melebihi batas. Mohon upgrade kamar ke Suite (ya/tidak): ");
                                String upgrade = scanner.nextLine();
                                if (upgrade.equalsIgnoreCase("ya")) {
                                    pilihan = 3;
                                    batasKapasitas = 6;
                                    namaKamar = "Suite";
                                } else {
                                    continue;
                                }
                            } else if (kapasitas > 6) {
                                System.out.println("Kapasitas terlalu banyak. \nSilahkan sewa beberapa kamar di transaksi lain.");
                                continue;
                            }
                        }

                        jenisKamar kamar = null;
                        switch (pilihan) {
                            case 1:
                                kamar = new jenisKamar.kamarReguler("Reguler", kapasitas, nomorKamar);
                                kamar.displayKamar();
                                break;
                            case 2:
                                kamar = new jenisKamar.kamarDeluxe("Deluxe", kapasitas, nomorKamar);
                                kamar.displayKamar();
                                break;
                            case 3:
                                kamar = new jenisKamar.kamarSuite("Suite", kapasitas, nomorKamar);
                                kamar.displayKamar();
                                break;
                            default:
                                System.out.println("Pilihan tidak valid.");
                                continue;
                        }

                        System.out.println("\nApakah ingin melanjutkan pemesanan?");
                        System.out.println("1. Lanjutkan pemesanan");
                        System.out.println("2. Kembali ke menu pemilihan kamar");
                        System.out.print("Masukkan pilihan: ");
                        int lanjutPesan = scanner.nextInt();
                        scanner.nextLine();
                        if (lanjutPesan == 2) continue;

                        System.out.println("\nMasukkan jumlah hari menginap.");
                        System.out.print("Jumlah hari: ");
                        int inap = scanner.nextInt();

                        System.out.println("\nApakah ingin menambah layanan tambahan?");
                        System.out.println("1. Ya");
                        System.out.println("2. Tidak");
                        System.out.print("Masukkan pilihan: ");
                        int pilihLayanan = scanner.nextInt();

                        boolean layananYesNo = false;
                        layananTambahan layananTambahan = null;
                        if (pilihLayanan == 1) {
                            System.out.println("\nPilih layanan tambahan:");
                            System.out.println("1. Breakfast");
                            System.out.println("2. Early Check-in");
                            System.out.println("3. Laundry or Dry Clean");
                            System.out.println("4. Car rental");
                            System.out.print("Masukkan pilihan: ");
                            int layanan = scanner.nextInt();
                            scanner.nextLine();

                            switch (layanan) {
                                case 1:
                                    layananTambahan = new layananTambahan.layananBreakfast("Breakfast");
                                    break;
                                case 2:
                                    layananTambahan = new layananTambahan.layananEarlyCheck("Early Check-in");
                                    break;
                                case 3:
                                    layananTambahan = new layananTambahan.layananLaundry("Laundry or Dry Clean");
                                    break;
                                case 4:
                                    layananTambahan = new layananTambahan.layananCarRental("Car rental");
                                    break;
                                default:
                                    System.out.println("Pilihan tidak valid.");
                                    continue;
                            }
                            layananTambahan.displayLayanan();
                            daftarLayanan.tambahLayanan(layananTambahan.getNamaLayanan(), layananTambahan.getHarga());
                            layananYesNo = true;
                        } else if (pilihLayanan == 2) {
                            System.out.println("Tidak ada layanan tambahan yang dipilih.");
                        } else {
                            System.out.println("Pilihan tidak valid.");
                            continue;
                        }

                        if (layananYesNo) {
                            Pembayaran pembayaran = new Pembayaran(pelanggan, kamar, inap, layananTambahan);
                            pembayaran.withServiceVoice();
                            String history = "Nama: " + pelanggan.getNama() +
                                    "\nNomor: " + pelanggan.getnoTelp() +
                                    "\nAlamat: " + pelanggan.getAlamat() +
                                    "\nJenis Kamar: " + kamar.jenis +
                                    "\nNomor kamar: " + kamar.nomorKamar +
                                    "\nKapasitas: " + kamar.kapasitas +
                                    "\nTotal Harga: " + pembayaran.ServiceTotal();
                            riwayatPelanggan.tambahRiwayat(history);
                            ketersediaanKamar.pakaiKamar(kamar.nomorKamar);
                        } else {
                            Pembayaran pembayaran = new Pembayaran(pelanggan, kamar, inap, null);
                            pembayaran.RoomInvoice();
                            String history = "Nama: " + pelanggan.getNama() +
                                    "\nNomor: " + pelanggan.getnoTelp() +
                                    "\nAlamat: " + pelanggan.getAlamat() +
                                    "\nJenis Kamar: " + kamar.jenis +
                                    "\nNomor kamar: " + kamar.nomorKamar +
                                    "\nKapasitas: " + kamar.kapasitas +
                                    "\nTotal Harga: " + pembayaran.roomTotal();
                            riwayatPelanggan.tambahRiwayat(history);
                            ketersediaanKamar.pakaiKamar(kamar.nomorKamar);
                        }
                        inputData = false;
                    }

                    System.out.println("\nApakah ingin melakukan transaksi lagi?");
                    System.out.println("1. Ya");
                    System.out.println("2. Tidak (Keluar)");
                    System.out.print("Masukkan pilihan: ");
                    int next = scanner.nextInt();
                    scanner.nextLine();
                    if (next != 1) {
                        System.out.println("Terima kasih telah menggunakan layanan Hotel XYZ!");
                        return;
                    }
                    break;

                case 2:
                    // Lihat riwayat pelanggan
                    riwayatPelanggan.tampilkanRiwayat();
                    break;

                case 3:
                    // Tampilkan ketersediaan kamar
                    boolean backToMenu = false;
                    while (!backToMenu) {
                        System.out.println("\nPilih kamar yang ingin ditampilkan:");
                        System.out.println("1. Kamar Reguler");
                        System.out.println("2. Kamar Deluxe");
                        System.out.println("3. Kamar Suite");
                        System.out.println("4. Queue Pesanan");
                        System.out.println("5. Kembali ke menu utama");
                        System.out.print("Masukkan pilihan: ");
                        int ketersediaan = scanner.nextInt();
                        scanner.nextLine();

                        switch (ketersediaan) {
                            case 1:
                                System.out.println("\nKetersediaan Kamar Reguler:");
                                ketersediaanKamar.tampilkanKetersediaan("A");
                                break;
                            case 2:
                                System.out.println("\nKetersediaan Kamar Deluxe:");
                                ketersediaanKamar.tampilkanKetersediaan("B");
                                break;
                            case 3:
                                System.out.println("\nKetersediaan Kamar Suite:");
                                ketersediaanKamar.tampilkanKetersediaan("C");
                                break;
                            case 4:
                                System.out.println("\nQueue Pesanan:");
                                queuePemesanan.tampilkanAntrian();
                                break;
                            case 5:
                                backToMenu = true;
                                continue;
                            default:
                                System.out.println("Pilihan tidak valid.");
                        }

                        if (!backToMenu && ketersediaan >= 1 && ketersediaan <= 3) {
                            System.out.println("\n1. Lihat ketersediaan kamar lain");
                            System.out.println("2. Kembali ke menu utama");
                            System.out.print("Pilihan: ");
                            int subMenu = scanner.nextInt();
                            scanner.nextLine();
                            if (subMenu == 2) {
                                backToMenu = true;
                            }
                        }
                    }
                    break;

                case 4:
                    // Lihat Riwayat tambahan pemesanan
                    System.out.println("RIWAYAT TAMBAHAN PESANAN");
                    daftarLayanan.tampilkanSemua();
                    break;

                case 5:
                    // Lihat shift kerja hotel
                    if (shift.head == null) {
                        shift.pegawaiShift("Pagi", "06", "12");
                        shift.pegawaiShift("Siang", "12", "18");
                        shift.pegawaiShift("Malam", "18", "00");
                        shift.pegawaiShift("Subuh", "00", "06");
                        shift.circular();
                    }
                    System.out.println("Masukkan Jam: ");
                    int jamM = scanner.nextInt();
                    scanner.nextLine();
                    shift.setJam(jamM);

                    System.out.print("\nLanjut ke shift berikutnya? (1 = ya, 2 = tidak): ");
                    int lanjut = scanner.nextInt();
                    while (lanjut == 1) {
                        shift.lanjutShift();
                        shift.allShift();
                        System.out.print("Lanjut ke shift berikutnya? (1 = ya, 2 = tidak): ");
                        lanjut = scanner.nextInt();
                    }
                    break;

                case 6:
                    // Undo Stack
                    if (!aksiStack.isEmpty()) {
                        riwayatAksi lastAction = aksiStack.pop();
                        System.out.println("Aksi terakhir di-undo: " + lastAction.getJenisAksi());
                        ketersediaanKamar.batalPakaiKamar(lastAction.getKamar().nomorKamar);
                    } else {
                        System.out.println("Tidak ada aksi untuk di-undo.");
                    }
                    break;

                default:
                    System.out.println("Pilihan tidak valid.");
            }
        }
    }
}
