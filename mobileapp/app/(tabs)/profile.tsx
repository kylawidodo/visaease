import React from "react";
import { View, Text, Image, Button, StyleSheet } from "react-native";
import StepCard from '@/components/StepCard'

// Placeholder component for FlagIcon (assume an actual FlagIcon component exists)
const FlagIcon = ({ countryCode }: { countryCode: string }) => (
    <Text>{countryCode === "US" ? "🇺🇸" : "🏳️"}</Text>
);

export default function ProfileScreen() {
    // Placeholder user data
    const user = {
        name: "John Doe",
        citizenship: "United States",
        countryCode: "US",
        passportNumber: "XXXX...1234",
    };

    return (
        <View style={styles.container}>
            {/* Profile Photo */}
            <Image
                source={{ uri: "https://via.placeholder.com/100" }} // Placeholder image
                style={styles.profileImage}
            />

            {/* Name */}
            <Text style={styles.name}>{user.name}</Text>

            {/* Citizenship */}
            <View style={styles.citizenship}>
                <FlagIcon countryCode={user.countryCode} />
                <Text style={styles.citizenshipText}>{user.citizenship}</Text>
            </View>

            {/* Passport Information */}
            <Text style={styles.passport}>Passport: {user.passportNumber}</Text>
            <Button title="View/Edit Passport Details" onPress={() => console.log("Navigate to Passport Page")} />

            {/* My Documents Link */}
            <Button title="My Documents" onPress={() => console.log("Navigate to Documents Page")} />
        

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
    },
    profileImage: {
        width: 100,
        height: 100,
        borderRadius: 50,
        marginBottom: 10,
    },
    name: {
        fontSize: 24,
        fontWeight: "bold",
    },
    citizenship: {
        flexDirection: "row",
        alignItems: "center",
        marginVertical: 10,
    },
    citizenshipText: {
        fontSize: 18,
        marginLeft: 5,
    },
    passport: {
        fontSize: 16,
        marginVertical: 10,
    },
});
