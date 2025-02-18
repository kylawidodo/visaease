import React from "react";
import { View, Text, Image, Button, StyleSheet } from "react-native";



  

export default function StepCard() {
    const step = {
        title_text: "Take a deep breath",
        subtitle_text: "This step doesn't require you to do anything, unless in fact you have some kind of reservation against taking a deep breath", 
        download: false,
        download_link: '@/README.md',
        link: true,
        link_site: 'https://docs.expo.dev/',
        upload: false, 
        continue: true
    };
    return (
        <View style={styles.container}>
            {/* title */}
            <Text style={styles.title}>{step.title_text}</Text>

            {/* subtitle */}
            <Text style={styles.subtitle}>{step.subtitle_text}</Text>

            {/* download link */}
            {step.download && (
                <Button title="Download form" onPress={() => console.log("Download the appropriate form")} />
            )}

            {/* web link */}
            {step.link && (
                <Button title="Link to site" onPress={() => console.log("Navigated to web site")} />
            )}
            
            {/* upload link */}
            {step.upload && (
                <Button  title="Upload form"  onPress={() => console.log("Upload completed form to server")} />
            )}

            {/* continue button, if no upload */}
            {step.continue && (
                <Button title="I have finished this step" onPress={() => console.log("Continuing to the next step")} />
            )}
            
        </View>
        
    )
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: "flex-start",
        justifyContent: "flex-start",
        padding: 5,
    }, 
    title: {
        fontSize: 16,
        fontWeight: "bold",
    }, 
    subtitle: {
        fontSize: 12
    }
});