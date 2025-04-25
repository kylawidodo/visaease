// components/fileDownloader.tsx
import { Directory, File, Paths } from "expo-file-system/next";

export const downloadFile = async (
  downloadLink: string,
  downloadFilename: string
): Promise<string | undefined> => {
  console.log(downloadLink); // path to the destination file, e.g. '${cacheDirectory}/pdfs/sample.pdf'
  console.log(downloadFilename); // path to the destination file, e.g. '${cacheDirectory}/pdfs/sample.pdf'

  const destination = new Directory(Paths.cache, downloadFilename);
  try {
    destination.create();
    const output = await File.downloadFileAsync(downloadLink, destination);
    console.log(output.exists); // true
    console.log(output.uri); // path to the downloaded file, e.g. '${cacheDirectory}/pdfs/sample.pdf'
    return output.uri;
  } catch (error) {
    console.error(error);
    return undefined;
  }
};
