public class Pelanggan {
    private String nama;
    private String noTelp;
    private String alamat;

    public Pelanggan(String nama, String noTelp, String alamat) {
        this.nama = nama;
        this.alamat = alamat;
        this.noTelp = noTelp;
    }

    

    public String getNama() {
        return nama;
    }

    public void setNama(String nama) {
        this.nama = nama;
    }

    public String getnoTelp() {
        return noTelp;
    }

    public void setnoTelp(String noTelp) {
        this.noTelp = noTelp;
    }

    public String getAlamat() {
        return alamat;
    }

    public void setAlamat() {
        this.alamat = alamat;
    }
}
