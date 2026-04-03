describe("Access Control", () => {
  describe("Route protection logic", () => {
    function shouldRedirect(
      pathname: string,
      isLoggedIn: boolean
    ): { redirect: string | null } {
      if (
        (pathname.startsWith("/files") || pathname.startsWith("/dashboard")) &&
        !isLoggedIn
      ) {
        return { redirect: "/login" };
      }

      return { redirect: null };
    }

    it("should redirect unauthenticated users from /files", () => {
      expect(shouldRedirect("/files", false).redirect).toBe("/login");
    });

    it("should redirect unauthenticated users from /dashboard", () => {
      expect(shouldRedirect("/dashboard", false).redirect).toBe("/login");
    });

    it("should allow authenticated users to /files", () => {
      expect(shouldRedirect("/files", true).redirect).toBeNull();
    });

    it("should allow authenticated users to /dashboard", () => {
      expect(shouldRedirect("/dashboard", true).redirect).toBeNull();
    });

    it("should not redirect on public routes", () => {
      expect(shouldRedirect("/", false).redirect).toBeNull();
      expect(shouldRedirect("/login", false).redirect).toBeNull();
    });
  });
});
