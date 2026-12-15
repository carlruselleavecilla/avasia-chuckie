export default function calculateAge(birthDate) {
    if (!birthDate) return '--';

    const today = new Date();
    const birth = new Date(`${birthDate.slice(0, 10)}T00:00:00`);

    let age = today.getFullYear() - birth.getFullYear();

    const hasBirthdayPassed = today.getMonth() > birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() >= birth.getDate());

    if (!hasBirthdayPassed) {
        age--;
    }

    return age;
}
