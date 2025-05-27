import { useTheme } from '../context/ThemeContext';
import { lightTheme, darkTheme } from '../theme/theme';

export const useAppTheme = () => {
  const { isDarkMode } = useTheme();
  const colors = isDarkMode ? darkTheme : lightTheme;

  return {
    colors,
    isDarkMode,
  };
};

export default useAppTheme; 